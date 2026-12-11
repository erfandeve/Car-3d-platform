import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { guard, jsonError, readJson } from "@/lib/server/security";
import { db } from "@/lib/server/db";

export async function POST(req: NextRequest) {
  const blocked = guard(req, "contact", 3, 10 * 60_000);
  if (blocked) return blocked;
  let body: unknown;
  try { body = await readJson(req, 8_000); } catch { return jsonError("درخواست نامعتبر است.", 400); }
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return jsonError("لطفاً فرم را کامل و درست پر کنید.", 422);
  // honeypot پر شده → ربات؛ پاسخ موفق جعلی بدون ذخیره
  if (parsed.data.website) return NextResponse.json({ ok: true });
  const { name, phone, subject, message } = parsed.data;
  await db.contactMessage.create({ data: { name, phone, subject, message } });
  return NextResponse.json({ ok: true });
}
