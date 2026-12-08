import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { getSession } from "@/lib/server/session";
import { orders } from "@/lib/server/mock-db";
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
  const order = orders.get(orderId);
  if (!session || !order || order.userId !== session.sub) notFound();

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] bg-white">
      <div className="bg-ink-900 p-6 text-white">
        <p className="flex items-center gap-2 text-xs text-white/60"><ShieldCheck className="size-4 text-emerald-400" aria-hidden /> درگاه پرداخت آزمایشی</p>
        <h1 className="mt-2 text-xl font-black">پرداخت سفارش <span className="ltr inline-block font-mono">{order.id}</span></h1>
      </div>
      <div className="space-y-5 p-6">
        <div className="flex items-center justify-between rounded-2xl bg-ink-50 p-4">
          <span className="text-sm text-ink-600">مبلغ قابل پرداخت</span>
          <span className="text-2xl font-black">{toman(order.total)}</span>
        </div>
        <p className="text-sm leading-7 text-ink-500">
          این صفحه جایگزین موقت درگاه بانکی است. پس از اتصال بک‌اند، کاربر به درگاه رسمی (مثلاً زرین‌پال) هدایت می‌شود و
          تأیید پرداخت سمت سرور انجام می‌گیرد. هیچ اطلاعات کارتی در این سایت وارد نمی‌شود.
        </p>
        {order.status === "awaiting_payment" ? <PayActions orderId={order.id} /> : <p className="font-bold text-ink-700">وضعیت این سفارش قابل پرداخت نیست.</p>}
      </div>
    </div>
  );
}
