import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PackageOpen } from "lucide-react";
import { getSession } from "@/lib/server/session";
import { orders, type Order } from "@/lib/server/mock-db";
import { cn, faNum, toman } from "@/lib/utils";

export const metadata: Metadata = { title: "سفارش‌های من", robots: { index: false } };

const STATUS: Record<Order["status"], { label: string; cls: string }> = {
  awaiting_payment: { label: "در انتظار پرداخت", cls: "bg-amber-50 text-amber-700" },
  paid: { label: "پرداخت‌شده", cls: "bg-emerald-50 text-success" },
  processing: { label: "در حال پردازش", cls: "bg-sky-50 text-sky-700" },
  cancelled: { label: "لغوشده", cls: "bg-red-50 text-danger" },
};

const dateFmt = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" });

export default function OrdersPage() {
  return (
    <div>
      <h1 className="mb-5 text-2xl font-black">سفارش‌های من</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-white" />}>
        <OrderList />
      </Suspense>
    </div>
  );
}

async function OrderList() {
  const s = await getSession();
  if (!s) redirect("/login?next=/account/orders");
  const list = orders.forUser(s.sub);
  if (!list.length) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] bg-white px-6 py-16 text-center">
        <PackageOpen className="size-12 text-ink-300" aria-hidden />
        <p className="font-bold">هنوز سفارشی ثبت نکرده‌اید</p>
        <Link href="/products" className="text-sm font-bold text-brand-600">شروع خرید</Link>
      </div>
    );
  }
  return (
    <ul className="space-y-4">
      {list.map((o) => (
        <li key={o.id} className="rounded-[var(--radius-card)] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-3">
            <div className="flex items-center gap-3">
              <span className="ltr font-mono text-sm font-bold">{o.id}</span>
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", STATUS[o.status].cls)}>{STATUS[o.status].label}</span>
            </div>
            <span className="text-xs text-ink-500">{dateFmt.format(new Date(o.createdAt))}</span>
          </div>
          <ul className="space-y-1.5 py-3 text-sm">
            {o.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3">
                <Link href={`/product/${i.slug}`} className="text-ink-700 hover:text-brand-600">{i.name} × {faNum(i.qty)}</Link>
                <span className="shrink-0 text-ink-500">{toman(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-ink-100 pt-3">
            <span className="text-sm text-ink-500">مبلغ کل</span>
            <span className="font-black">{toman(o.total)}</span>
          </div>
          {o.status === "awaiting_payment" && (
            <Link href={`/checkout/pay/${o.id}`} className="mt-3 inline-block text-sm font-bold text-brand-600">پرداخت سفارش ←</Link>
          )}
        </li>
      ))}
    </ul>
  );
}
