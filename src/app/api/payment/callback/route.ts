import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { orders } from "@/lib/server/store";
import { verifyPayment } from "@/lib/server/zarinpal";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { rateLimit, clientIp } from "@/lib/server/security";

/**
 * Rückkehr vom ZarinPal-Gateway (GET ?Authority=…&Status=OK|NOK&order=…).
 * Die Zahlung gilt erst nach serverseitiger Verifizierung (Authority + Betrag aus der DB) als bezahlt.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const result = (order: string, ok: boolean) =>
    NextResponse.redirect(new URL(`/checkout/result?order=${encodeURIComponent(order)}&status=${ok ? "success" : "failed"}`, url));

  if (!rateLimit(`pay-cb:${clientIp(req)}`, 30, 60_000).ok) return new NextResponse("Too many requests", { status: 429 });
  const authority = url.searchParams.get("Authority") ?? "";
  const status = url.searchParams.get("Status");
  if (!/^[A-Za-z0-9]{10,64}$/.test(authority)) return NextResponse.redirect(new URL("/account/orders", url));

  const order = await orders.byAuthority(authority);
  if (!order) return NextResponse.redirect(new URL("/account/orders", url));
  if (order.status === "PAID") return result(order.id, true);
  if (order.status !== "AWAITING_PAYMENT") return result(order.id, false);

  if (status !== "OK") {
    await orders.setStatus(order.id, "CANCELLED");
    revalidateTag(PRODUCTS_TAG, "max");
    return result(order.id, false);
  }

  const v = await verifyPayment({ amount: order.total, authority });
  if (!v.ok) {
    await orders.setStatus(order.id, "CANCELLED");
    revalidateTag(PRODUCTS_TAG, "max");
    return result(order.id, false);
  }
  await orders.markPaid(order.id, v.refId);
  return result(order.id, true);
}
