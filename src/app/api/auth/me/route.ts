import { NextResponse } from "next/server";
import { getSession } from "@/lib/server/session";

export async function GET() {
  const s = await getSession();
  return NextResponse.json({ user: s ? { name: s.name, phone: s.phone, admin: s.role === "ADMIN" } : null });
}
