import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import { otpRequestSchema, otpVerifySchema } from "@/lib/validation";
import { guard, jsonError, readJson } from "@/lib/server/security";
import { users } from "@/lib/server/mock-db";
import { createSessionCookie } from "@/lib/server/session";

/**
 * ورود با کد یک‌بارمصرف (نسخه‌ی آزمایشی).
 * در بک‌اند واقعی کد با سرویس پیامک ارسال می‌شود؛ اینجا فقط در لاگ سرور توسعه چاپ می‌شود.
 */
type Otp = { code: string; exp: number; tries: number };
const store = ((globalThis as unknown as { __otp?: Map<string, Otp> }).__otp ??= new Map());

export async function POST(req: NextRequest) {
  const blocked = guard(req, "otp", 6);
  if (blocked) return blocked;
  let body: unknown;
  try { body = await readJson(req); } catch { return jsonError("درخواست نامعتبر است.", 400); }

  const action = (body as { action?: string })?.action;
  if (action === "request") {
    const parsed = otpRequestSchema.safeParse(body);
    if (!parsed.success) return jsonError("شماره موبایل نامعتبر است.", 422);
    const code = String(randomInt(10000, 99999));
    store.set(parsed.data.phone, { code, exp: Date.now() + 2 * 60_000, tries: 0 });
    if (process.env.NODE_ENV !== "production") console.info(`[OTP][dev] ${parsed.data.phone}: ${code}`);
    return NextResponse.json({ ok: true, ttl: 120 });
  }

  if (action === "verify") {
    const parsed = otpVerifySchema.safeParse(body);
    if (!parsed.success) return jsonError("کد نامعتبر است.", 422);
    const entry = store.get(parsed.data.phone);
    if (!entry || entry.exp < Date.now()) return jsonError("کد منقضی شده است؛ دوباره درخواست دهید.", 410);
    entry.tries += 1;
    if (entry.tries > 5) { store.delete(parsed.data.phone); return jsonError("تعداد تلاش‌ها بیش از حد مجاز است.", 429); }
    if (entry.code !== parsed.data.code) return jsonError("کد وارد شده اشتباه است.", 401);
    store.delete(parsed.data.phone);
    const user = users.byPhone(parsed.data.phone);
    if (!user) return jsonError("حسابی با این شماره پیدا نشد؛ ابتدا ثبت‌نام کنید.", 404);
    await createSessionCookie({ sub: user.id, name: user.name, phone: user.phone });
    return NextResponse.json({ ok: true, user: { name: user.name, phone: user.phone } });
  }

  return jsonError("درخواست نامعتبر است.", 400);
}
