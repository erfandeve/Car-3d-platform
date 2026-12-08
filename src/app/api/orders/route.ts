import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validation";
import { guard, jsonError, readJson } from "@/lib/server/security";
import { getSession } from "@/lib/server/session";
import { findProductById } from "@/lib/catalog";
import { computeTotals } from "@/lib/pricing";
import { orders } from "@/lib/server/mock-db";

export async function POST(req: NextRequest) {
  const blocked = guard(req, "orders", 10);
  if (blocked) return blocked;
  const session = await getSession();
  if (!session) return jsonError("برای ثبت سفارش وارد حساب کاربری شوید.", 401);

  let body: unknown;
  try { body = await readJson(req, 32_000); } catch { return jsonError("درخواست نامعتبر است.", 400); }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("اطلاعات سفارش نامعتبر است.", 422, { issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
  }
  const input = parsed.data;

  // قیمت و موجودی فقط از منبع سرور خوانده می‌شود؛ مقادیر ارسالی کلاینت نادیده گرفته می‌شوند.
  const items = [];
  for (const { id, qty } of input.items) {
    const p = findProductById(id);
    if (!p) return jsonError("یکی از کالاهای سبد دیگر موجود نیست.", 409);
    if (p.stock < qty) return jsonError(`موجودی «${p.name}» کافی نیست.`, 409);
    items.push({ id: p.id, slug: p.slug, name: p.name, price: p.price, qty });
  }
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const totals = computeTotals(subtotal, input.shipping, input.coupon);
  if (input.coupon && totals.couponError) return jsonError(totals.couponError, 422);

  const order = orders.create({
    userId: session.sub,
    items,
    subtotal,
    discount: totals.discount,
    shippingCost: totals.shippingCost,
    total: totals.total,
    shipping: input.shipping,
    payment: input.payment,
    address: input.address as Record<string, string>,
    status: input.payment === "online" ? "awaiting_payment" : "processing",
  });

  const redirect = input.payment === "online" ? `/checkout/pay/${order.id}` : `/checkout/result?order=${order.id}&status=success`;
  return NextResponse.json({ ok: true, orderId: order.id, total: order.total, redirect }, { status: 201 });
}
