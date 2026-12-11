import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { guard, jsonError, readJson } from "@/lib/server/security";
import { getSession } from "@/lib/server/session";
import { orders } from "@/lib/server/store";
import { gatewayEnabled, mockGatewayAllowed, requestPayment } from "@/lib/server/zarinpal";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { SITE } from "@/lib/utils";

/**
 * Bezahlen einer offenen Bestellung.
 * - Mit ZarinPal: neue Authority anfordern und Gateway-URL zurückgeben.
 * - Ohne Gateway (nur Entwicklung): Simulation mit result = success | cancel.
 */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/orders/[id]/pay">) {
  const blocked = guard(req, "pay", 10);
  if (blocked) return blocked;
  const session = await getSession();
  if (!session) return jsonError("نشست شما منقضی شده است.", 401);

  const { id } = await ctx.params;
  const order = await orders.get(id);
  if (!order || order.userId !== session.sub) return jsonError("سفارش پیدا نشد.", 404);
  if (order.status !== "AWAITING_PAYMENT") return jsonError("وضعیت سفارش قابل پرداخت نیست.", 409);

  let body: unknown;
  try { body = await readJson(req); } catch { return jsonError("درخواست نامعتبر است.", 400); }
  const result = (body as { result?: string })?.result;

  if (gatewayEnabled()) {
    const pay = await requestPayment({ amount: order.total, orderId: order.id, callbackUrl: `${SITE.url}/api/payment/callback?order=${order.id}`, mobile: session.phone });
    if (!pay) return jsonError("اتصال به درگاه پرداخت ممکن نشد؛ کمی بعد دوباره تلاش کنید.", 502);
    await orders.setAuthority(order.id, pay.authority);
    return NextResponse.json({ ok: true, redirect: pay.url });
  }

  if (!mockGatewayAllowed()) return jsonError("درگاه پرداخت پیکربندی نشده است.", 503);
  if (result !== "success" && result !== "cancel") return jsonError("درخواست نامعتبر است.", 400);
  if (result === "success") await orders.markPaid(id, `TEST-${Date.now()}`);
  else {
    await orders.setStatus(id, "CANCELLED");
    revalidateTag(PRODUCTS_TAG, "max");
  }
  return NextResponse.json({ ok: true, redirect: `/checkout/result?order=${id}&status=${result === "success" ? "success" : "failed"}` });
}
