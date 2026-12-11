import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { getSession } from "@/lib/server/session";
import { orders } from "@/lib/server/store";
import { gatewayEnabled } from "@/lib/server/zarinpal";
import { PayActions } from "@/components/checkout/PayActions";
import { toman } from "@/lib/utils";

export const metadata: Metadata = { title: "پرداخت", robots: { index: false } };

export default function PayPage({ params }: PageProps<"/checkout/pay/[orderId]">) {
  return (
    <Container className="max-w-xl py-12">
      <Suspense fallback={<div className="h-80 animate-pulse rounded-[var(--radius-card)] bg-white" />}>
        <PayCard params={params} />
      </Suspense>
    </Container>
  );
}

async function PayCard({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const session = await getSession();
  const order = await orders.get(orderId);
  const live = gatewayEnabled();
  if (!session || !order || order.userId !== session.sub) notFound();

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] bg-white">
      <div className="bg-ink-900 p-6 text-white">
        <p className="flex items-center gap-2 text-xs text-white/60"><ShieldCheck className="size-4 text-emerald-400" aria-hidden /> {live ? "پرداخت امن با زرین‌پال" : "درگاه پرداخت آزمایشی"}</p>
        <h1 className="mt-2 text-xl font-black">پرداخت سفارش <span className="ltr inline-block font-mono">{order.id}</span></h1>
      </div>
      <div className="space-y-5 p-6">
        <div className="flex items-center justify-between rounded-2xl bg-ink-50 p-4">
          <span className="text-sm text-ink-600">مبلغ قابل پرداخت</span>
          <span className="text-2xl font-black">{toman(order.total)}</span>
        </div>
        <p className="text-sm leading-7 text-ink-500">
          {live
            ? "با زدن دکمه‌ی زیر به درگاه رسمی زرین‌پال منتقل می‌شوید. اطلاعات کارت فقط در درگاه بانکی وارد می‌شود و تأیید پرداخت سمت سرور انجام می‌گیرد."
            : "درگاه بانکی هنوز پیکربندی نشده و این صفحه فقط در محیط توسعه، پرداخت را شبیه‌سازی می‌کند."}
        </p>
        {order.status === "AWAITING_PAYMENT" ? <PayActions orderId={order.id} live={live} /> : <p className="font-bold text-ink-700">وضعیت این سفارش قابل پرداخت نیست.</p>}
      </div>
    </div>
  );
}
