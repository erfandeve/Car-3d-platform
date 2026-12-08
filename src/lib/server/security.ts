import "server-only";
import { NextResponse, type NextRequest } from "next/server";

/**
 * محافظت CSRF برای Route Handlerها: درخواست‌های تغییردهنده باید از همان Origin بیایند
 * (در کنار کوکی SameSite=Lax).
 */
export function assertSameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** محدودیت نرخ ساده‌ی درون‌حافظه‌ای (در تولید با Redis جایگزین شود). */
const buckets = (globalThis as unknown as { __rl?: Map<string, { n: number; reset: number }> }).__rl ??= new Map();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { n: 1, reset: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  b.n += 1;
  if (b.n > limit) return { ok: false, retryAfter: Math.ceil((b.reset - now) / 1000) };
  return { ok: true, retryAfter: 0 };
}

export function clientIp(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

export function jsonError(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, message, ...extra }, { status });
}

/** خواندن امن بدنه‌ی JSON با محدودیت حجم */
export async function readJson(req: NextRequest, maxBytes = 16_000): Promise<unknown> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > maxBytes) throw new Error("payload too large");
  const text = await req.text();
  if (text.length > maxBytes) throw new Error("payload too large");
  return JSON.parse(text);
}

/** گارد مشترک برای POSTها */
export function guard(req: NextRequest, bucket: string, limit = 10, windowMs = 60_000) {
  if (!assertSameOrigin(req)) return jsonError("درخواست نامعتبر است.", 403);
  if (!req.headers.get("content-type")?.includes("application/json")) return jsonError("نوع محتوا نامعتبر است.", 415);
  const rl = rateLimit(`${bucket}:${clientIp(req)}`, limit, windowMs);
  if (!rl.ok) return jsonError("تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.", 429, { retryAfter: rl.retryAfter });
  return null;
}
