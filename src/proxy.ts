import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Proxy: مسیرهای حساب کاربری و تسویه‌حساب فقط با نشست معتبر قابل دسترسی‌اند.
 * این یک بررسی خوش‌بینانه (optimistic) است؛ Route Handlerها نشست را دوباره بررسی می‌کنند.
 */
const PROTECTED = ["/account", "/checkout", "/admin"];

function key() {
  const s = process.env.SESSION_SECRET;
  return new TextEncoder().encode(s && s.length >= 32 ? s : "dev-only-insecure-secret-change-me-please-0000");
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (!PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return NextResponse.next();

  const token = req.cookies.get("mrd_session")?.value;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
      // Admin-Bereich für Nicht-Admins verbergen (echte 404); die Seiten prüfen die Rolle zusätzlich in der DB.
      if (pathname.startsWith("/admin") && payload.role !== "ADMIN") {
        return NextResponse.rewrite(new URL("/_not-found", req.url), { status: 404 });
      }
      return NextResponse.next();
    } catch {
      /* نشست نامعتبر → ورود */
    }
  }
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  const res = NextResponse.redirect(url);
  if (token) res.cookies.delete("mrd_session");
  return res;
}

export const config = {
  matcher: ["/account/:path*", "/checkout/:path*", "/admin/:path*"],
};
