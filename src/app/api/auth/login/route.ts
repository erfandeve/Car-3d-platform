import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";
import { guard, jsonError, readJson } from "@/lib/server/security";
import { users } from "@/lib/server/store";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { createSessionCookie } from "@/lib/server/session";

// هش ثابت برای یکسان کردن زمان پاسخ وقتی کاربر وجود ندارد (جلوگیری از user enumeration)
const dummyHash = hashPassword("timing-equalizer-0");

export async function POST(req: NextRequest) {
  const blocked = guard(req, "login", 8);
  if (blocked) return blocked;

  let body: unknown;
  try { body = await readJson(req); } catch { return jsonError("درخواست نامعتبر است.", 400); }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return jsonError("اطلاعات ورود نامعتبر است.", 422);

  const { phone, password, remember } = parsed.data;
  const user = await users.byPhone(phone);
  const ok = user ? await verifyPassword(password, user.hash) : (await verifyPassword(password, await dummyHash), false);
  if (!user || !ok) return jsonError("شماره موبایل یا رمز عبور اشتباه است.", 401);

  await createSessionCookie({ sub: user.id, name: user.name, phone: user.phone, role: user.role }, remember ?? true);
  return NextResponse.json({ ok: true, user: { name: user.name, phone: user.phone, admin: user.role === "ADMIN" } });
}
