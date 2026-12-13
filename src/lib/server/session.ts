import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "mrd_session";
const MAX_AGE = 60 * 60 * 24 * 7; // ۷ روز

/** role ist nur ein Hinweis für den Proxy; maßgeblich ist die Rolle in der Datenbank. */
export type Session = { sub: string; name: string; phone: string; role?: "USER" | "ADMIN" };

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be set (≥ 32 chars) in production");
    }
    return new TextEncoder().encode("dev-only-insecure-secret-change-me-please-0000");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(s: Session) {
  return new SignJWT({ name: s.name, phone: s.phone, role: s.role ?? "USER" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(s.sub)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    return { sub: payload.sub, name: String(payload.name ?? ""), phone: String(payload.phone ?? ""), role: payload.role === "ADMIN" ? "ADMIN" : "USER" };
  } catch {
    return null;
  }
}

export async function createSessionCookie(s: Session, remember = true) {
  const token = await signSession(s);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    // Secure, sobald die Seite unter https läuft; vor der Domain (Betrieb per IP über http) sonst kein Login möglich
    secure: process.env.NODE_ENV === "production" && (process.env.NEXT_PUBLIC_SITE_URL ?? "https://").startsWith("https://"),
    sameSite: "lax",
    path: "/",
    ...(remember ? { maxAge: MAX_AGE } : {}),
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getSession() {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}
