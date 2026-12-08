import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { guard, jsonError, readJson } from "@/lib/server/security";
import { getSession } from "@/lib/server/session";
import { orders } from "@/lib/server/mock-db";

/**
 * شبیه‌ساز بازگشت از درگاه پرداخت. در تولید، این مسیر callback درگاه (مثلاً زرین‌پال) است
 * و تأیید پرداخت (verify) باید سمت سرور با Authority و مبلغ سفارش انجام شود.
 */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/orders/[id]/pay">) {
  const blocked = guard(req, "pay", 10);
  if (blocked) return blocked;
  const session = await getSession();
  if (!session) return jsonError("نشست شما منقضی شده است.", 401);

  const { id } = await ctx.params;
  const order = orders.get(id);
  if (!order || order.userId !== session.sub) return jsonError("سفارش پیدا نشد.", 404);
  if (order.status !== "awaiting_payment") return jsonError("وضعیت سفارش قابل پرداخت نیست.", 409);

  let body: unknown;
  try { body = await readJson(req); } catch { return jsonError("درخواست نامعتبر است.", 400); }
  const result = (body as { result?: string })?.result;
  if (result !== "success" && result !== "cancel") return jsonError("درخواست نامعتبر است.", 400);

  orders.setStatus(id, result === "success" ? "paid" : "cancelled");
  return NextResponse.json({ ok: true, redirect: `/checkout/result?order=${id}&status=${result === "success" ? "success" : "failed"}` });
}
