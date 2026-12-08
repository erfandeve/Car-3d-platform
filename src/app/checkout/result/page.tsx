import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "نتیجه‌ی سفارش", robots: { index: false } };

export default function ResultPage({ searchParams }: PageProps<"/checkout/result">) {
  return (
    <Container className="max-w-xl py-16">
      <Suspense fallback={<div className="h-72 animate-pulse rounded-[var(--radius-card)] bg-white" />}>
        {searchParams.then((sp) => {
          const ok = sp.status === "success";
          const order = typeof sp.order === "string" && /^MR-[A-Z0-9]{6,20}$/.test(sp.order) ? sp.order : null;
          return (
            <div className="flex flex-col items-center gap-4 rounded-[var(--radius-card)] bg-white p-10 text-center">
              {ok ? <CheckCircle2 className="size-16 text-success" aria-hidden /> : <XCircle className="size-16 text-danger" aria-hidden />}
              <h1 className="text-2xl font-black">{ok ? "سفارش شما با موفقیت ثبت شد" : "پرداخت انجام نشد"}</h1>
              {order && <p className="text-sm text-ink-500">کد پیگیری: <b className="ltr inline-block font-mono text-ink-900">{order}</b></p>}
              <p className="max-w-sm text-sm leading-7 text-ink-500">
                {ok
                  ? "جزئیات سفارش و وضعیت ارسال را می‌توانید در بخش سفارش‌های حساب کاربری دنبال کنید."
                  : "مبلغی از حساب شما کسر نشده است. در صورت کسر وجه، طی ۷۲ ساعت به حساب شما بازمی‌گردد."}
              </p>
              <div className="mt-2 flex gap-2">
                <Link href="/account/orders" className={buttonClass("dark")}>سفارش‌های من</Link>
                <Link href="/products" className={buttonClass("outline")}>ادامه‌ی خرید</Link>
              </div>
            </div>
          );
        })}
      </Suspense>
    </Container>
  );
}
