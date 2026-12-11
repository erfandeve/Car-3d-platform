import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validation";
import { guard, jsonError, readJson } from "@/lib/server/security";
import { users } from "@/lib/server/store";
import { createSessionCookie } from "@/lib/server/session";

export async function POST(req: NextRequest) {
  const blocked = guard(req, "register", 5);
  if (blocked) return blocked;

  let body: unknown;
  try { body = await readJson(req); } catch { return jsonError("درخواست نامعتبر است.", 400); }
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("لطفاً خطاهای فرم را برطرف کنید.", 422, { issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
  }
  const { name, phone, password } = parsed.data;
  if (await users.byPhone(phone)) return jsonError("با این شماره قبلاً ثبت‌نام شده است. وارد شوید.", 409);

  const user = await users.create(name, phone, password);
  await createSessionCookie({ sub: user.id, name: user.name, phone: user.phone, role: user.role });
  return NextResponse.json({ ok: true, user: { name: user.name, phone: user.phone } }, { status: 201 });
}
