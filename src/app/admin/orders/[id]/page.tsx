import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/admin";
import { db } from "@/lib/server/db";
import { ORDER_STATUS } from "@/lib/order-status";
import { SHIPPING_METHODS, type ShippingMethod } from "@/lib/pricing";
import { faNum, toman } from "@/lib/utils";
import { AdminPage, Badge, Card, dateFmt } from "../../ui";
import { StatusForm } from "./StatusForm";

export const metadata: Metadata = { title: "جزئیات سفارش" };

export default function OrderAdmin({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <AdminPage title="جزئیات سفارش" actions={<Link href="/admin/orders" className="text-sm font-bold text-brand-600">← همه‌ی سفارش‌ها</Link>}>
      <Detail params={params} />
    </AdminPage>
  );
}

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { items: true, user: { select: { name: true, phone: true } } } });
  if (!o) notFound();
  const a = o.address as Record<string, string>;
  const ship = SHIPPING_METHODS[o.shipping as ShippingMethod];

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <Card>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span className="ltr font-mono text-lg font-black">{o.id}</span>
            <Badge className={ORDER_STATUS[o.status].cls}>{ORDER_STATUS[o.status].label}</Badge>
            <span className="ms-auto text-xs text-ink-500">{dateFmt.format(o.createdAt)}</span>
          </div>
          <ul className="divide-y divide-ink-100 text-sm">
            {o.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-2">
                <Link href={`/product/${i.slug}`} className="hover:text-brand-600">{i.name} × {faNum(i.qty)}</Link>
                <span className="shrink-0">{toman(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1.5 border-t border-ink-100 pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-ink-500">جمع کالاها</dt><dd>{toman(o.subtotal)}</dd></div>
            {o.discount > 0 && <div className="flex justify-between text-success"><dt>تخفیف {o.coupon && <span className="ltr inline-block">({o.coupon})</span>}</dt><dd>−{toman(o.discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-ink-500">ارسال ({ship?.label ?? o.shipping})</dt><dd>{o.shippingCost ? toman(o.shippingCost) : "رایگان"}</dd></div>
            <div className="flex justify-between text-base font-black"><dt>مبلغ کل</dt><dd>{toman(o.total)}</dd></div>
          </dl>
        </Card>
        <Card>
          <h2 className="mb-3 font-extrabold">نشانی تحویل</h2>
          <p className="text-sm leading-7">
            {a.receiver} — <span className="ltr inline-block">{a.phone}</span><br />
            {a.province}، {a.city}، {a.address}<br />
            کد پستی: <span className="ltr inline-block">{a.postalCode}</span>
          </p>
          {o.note && <p className="mt-3 rounded-xl bg-ink-50 p-3 text-sm">یادداشت مشتری: {o.note}</p>}
        </Card>
      </div>
      <div className="space-y-4">
        <Card>
          <h2 className="mb-3 font-extrabold">وضعیت سفارش</h2>
          {o.status === "CANCELLED" ? <p className="text-sm text-ink-500">این سفارش لغو شده و موجودی کالاها برگشت خورده است.</p> : <StatusForm id={o.id} status={o.status} />}
        </Card>
        <Card>
          <h2 className="mb-3 font-extrabold">مشتری و پرداخت</h2>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-ink-500">نام</dt><dd>{o.user.name}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-500">موبایل</dt><dd className="ltr">{o.user.phone}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-500">روش پرداخت</dt><dd>{o.payment === "ONLINE" ? "آنلاین (زرین‌پال)" : "پرداخت در محل"}</dd></div>
            {o.refId && <div className="flex justify-between"><dt className="text-ink-500">کد رهگیری بانک</dt><dd className="ltr font-mono">{o.refId}</dd></div>}
            {o.paidAt && <div className="flex justify-between"><dt className="text-ink-500">زمان پرداخت</dt><dd>{dateFmt.format(o.paidAt)}</dd></div>}
          </dl>
        </Card>
      </div>
    </div>
  );
}
