import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { otpRequestSchema, otpVerifySchema } from "@/lib/validation";
import { guard, jsonError, rateLimit, readJson } from "@/lib/server/security";
import { db } from "@/lib/server/db";
import { users } from "@/lib/server/store";
import { sendOtp } from "@/lib/server/sms";
import { createSessionCookie } from "@/lib/server/session";

/** ورود با کد یک‌بارمصرف پیامکی. کد فقط به‌صورت هش (همراه با شماره) در پایگاه‌داده ذخیره می‌شود. */
const TTL_MS = 2 * 60_000;
const hashCode = (phone: string, code: string) =>
  createHash("sha256").update(`${phone}:${code}:${process.env.SESSION_SECRET ?? ""}`).digest();

export async function POST(req: NextRequest) {
  const blocked = guard(req, "otp", 6);
  if (blocked) return blocked;
  let body: unknown;
  try { body = await readJson(req); } catch { return jsonError("درخواست نامعتبر است.", 400); }

  const action = (body as { action?: string })?.action;
  if (action === "request") {
    const parsed = otpRequestSchema.safeParse(body);
    if (!parsed.success) return jsonError("شماره موبایل نامعتبر است.", 422);
    const { phone } = parsed.data;
    // هر شماره حداکثر ۳ پیامک در ۱۰ دقیقه (جلوگیری از SMS bombing)
    const rl = rateLimit(`otp-phone:${phone}`, 3, 10 * 60_000);
    if (!rl.ok) return jsonError("تعداد درخواست کد زیاد است؛ کمی بعد دوباره تلاش کنید.", 429, { retryAfter: rl.retryAfter });
    // برای شماره‌ی ثبت‌نشده پیامکی ارسال نمی‌شود (ثبت‌نام هم وجود شماره را اعلام می‌کند، پس افشای اضافه‌ای نیست)
    if (!(await users.byPhone(phone))) return jsonError("حسابی با این شماره پیدا نشد؛ ابتدا ثبت‌نام کنید.", 404);

    const code = String(randomInt(10000, 100000));
    await db.otp.upsert({
      where: { phone },
      create: { phone, codeHash: hashCode(phone, code).toString("hex"), expiresAt: new Date(Date.now() + TTL_MS) },
      update: { codeHash: hashCode(phone, code).toString("hex"), expiresAt: new Date(Date.now() + TTL_MS), tries: 0 },
    });
    if (!(await sendOtp(phone, code))) return jsonError("ارسال پیامک ممکن نشد؛ لطفاً با رمز عبور وارد شوید.", 503);
    return NextResponse.json({ ok: true, ttl: TTL_MS / 1000 });
  }

  if (action === "verify") {
    const parsed = otpVerifySchema.safeParse(body);
    if (!parsed.success) return jsonError("کد نامعتبر است.", 422);
    const { phone, code } = parsed.data;
    const entry = await db.otp.findUnique({ where: { phone } });
    if (!entry || entry.expiresAt.getTime() < Date.now()) return jsonError("کد منقضی شده است؛ دوباره درخواست دهید.", 410);
    if (entry.tries >= 5) {
      await db.otp.delete({ where: { phone } });
      return jsonError("تعداد تلاش‌ها بیش از حد مجاز است.", 429);
    }
    const expected = Buffer.from(entry.codeHash, "hex");
    const got = hashCode(phone, code);
    if (expected.length !== got.length || !timingSafeEqual(expected, got)) {
      await db.otp.update({ where: { phone }, data: { tries: { increment: 1 } } });
      return jsonError("کد وارد شده اشتباه است.", 401);
    }
    await db.otp.delete({ where: { phone } });
    const user = await users.byPhone(phone);
    if (!user) return jsonError("حسابی با این شماره پیدا نشد؛ ابتدا ثبت‌نام کنید.", 404);
    await createSessionCookie({ sub: user.id, name: user.name, phone: user.phone, role: user.role });
    return NextResponse.json({ ok: true, user: { name: user.name, phone: user.phone, admin: user.role === "ADMIN" } });
  }

  return jsonError("درخواست نامعتبر است.", 400);
}
