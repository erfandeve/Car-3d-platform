import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { assertSameOrigin, jsonError } from "@/lib/server/security";
import { clearSessionCookie } from "@/lib/server/session";

export async function POST(req: NextRequest) {
  if (!assertSameOrigin(req)) return jsonError("درخواست نامعتبر است.", 403);
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
