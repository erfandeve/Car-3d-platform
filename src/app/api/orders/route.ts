import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { checkoutSchema } from "@/lib/validation";
import { guard, jsonError, readJson } from "@/lib/server/security";
import { getSession } from "@/lib/server/session";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { computeTotals } from "@/lib/pricing";
import { orders, StockError, users } from "@/lib/server/store";
import { gatewayEnabled, mockGatewayAllowed, requestPayment } from "@/lib/server/zarinpal";
import { SITE } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const blocked = guard(req, "orders", 10);
  if (blocked) return blocked;
  const session = await getSession();
  const user = session && (await users.byId(session.sub));
  if (!user) return jsonError("برای ثبت سفارش وارد حساب کاربری شوید.", 401);

  let body: unknown;
  try { body = await readJson(req, 32_000); } catch { return jsonError("درخواست نامعتبر است.", 400); }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("اطلاعات سفارش نامعتبر است.", 422, { issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
  }
  const input = parsed.data;
  if (input.payment === "online" && !gatewayEnabled() && !mockGatewayAllowed()) {
    return jsonError("پرداخت آنلاین موقتاً در دسترس نیست؛ لطفاً «پرداخت در محل» را انتخاب کنید.", 503);
  }

  // قیمت و موجودی فقط از پایگاه‌داده خوانده می‌شود؛ مقادیر ارسالی کلاینت نادیده گرفته می‌شوند.
  let order;
  try {
    order = await orders.create({
      userId: user.id,
      items: input.items.map(({ id, qty }) => ({ productId: id, qty })),
      shipping: input.shipping,
      payment: input.payment === "online" ? "ONLINE" : "COD",
      address: input.address as Record<string, string>,
      coupon: input.coupon,
      note: input.note,
      totals: (subtotal) => {
        const t = computeTotals(subtotal, input.shipping, input.coupon);
        return { ...t, error: input.coupon ? t.couponError : undefined };
      },
    });
  } catch (e) {
    if (e instanceof StockError) return jsonError(e.message, 409);
    throw e;
  }
  revalidateTag(PRODUCTS_TAG, "max"); // موجودی تغییر کرده است

  if (input.payment === "cod") {
    return NextResponse.json({ ok: true, orderId: order.id, total: order.total, redirect: `/checkout/result?order=${order.id}&status=success` }, { status: 201 });
  }
  if (!gatewayEnabled()) {
    return NextResponse.json({ ok: true, orderId: order.id, total: order.total, redirect: `/checkout/pay/${order.id}` }, { status: 201 });
  }
  const pay = await requestPayment({
    amount: order.total,
    orderId: order.id,
    callbackUrl: `${SITE.url}/api/payment/callback?order=${order.id}`,
    mobile: user.phone,
  });
  if (!pay) {
    return NextResponse.json({ ok: true, orderId: order.id, total: order.total, redirect: `/checkout/result?order=${order.id}&status=failed` }, { status: 201 });
  }
  await orders.setAuthority(order.id, pay.authority);
  return NextResponse.json({ ok: true, orderId: order.id, total: order.total, redirect: pay.url }, { status: 201 });
}
