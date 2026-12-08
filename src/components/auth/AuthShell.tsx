import { BadgeCheck, Truck, Wrench } from "lucide-react";
import { LogoMark } from "@/components/layout/Logo";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-0 overflow-hidden px-4 py-10 lg:grid-cols-2 lg:py-16">
      <div className="hidden flex-col justify-between rounded-s-[var(--radius-card)] bg-ink-900 p-10 text-white lg:flex">
        <LogoMark className="size-14 text-brand-500 [--logo-hole:#15161a]" />
        <div>
          <h2 className="text-3xl font-black leading-snug">قطعه‌ی اصل،<br />بدون دردسر.</h2>
          <ul className="mt-6 space-y-3 text-sm text-white/70">
            <li className="flex items-center gap-2"><BadgeCheck className="size-5 text-brand-400" aria-hidden /> ضمانت اصالت همه‌ی کالاها</li>
            <li className="flex items-center gap-2"><Truck className="size-5 text-brand-400" aria-hidden /> پیگیری لحظه‌ای سفارش</li>
            <li className="flex items-center gap-2"><Wrench className="size-5 text-brand-400" aria-hidden /> ذخیره‌ی خودرو و پیشنهاد قطعه‌ی سازگار</li>
          </ul>
        </div>
        <p className="text-xs text-white/40">لوازم یدکی مرادی</p>
      </div>
      <div className="rounded-[var(--radius-card)] bg-white p-6 sm:p-10 lg:rounded-s-none">
        <h1 className="text-2xl font-black">{title}</h1>
        <p className="mb-6 mt-1 text-sm text-ink-500">{subtitle}</p>
        {children}
        <div className="mt-6 border-t border-ink-100 pt-5 text-center text-sm text-ink-600">{footer}</div>
      </div>
    </div>
  );
}

