import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Package, ShieldCheck, Wallet } from "lucide-react";
import { getSession } from "@/lib/server/session";
import { orders } from "@/lib/server/store";
import { faNum, toman } from "@/lib/utils";

export const metadata: Metadata = { title: "حساب کاربری", robots: { index: false } };

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-white" />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const s = await getSession();
  if (!s) redirect("/login?next=/account");
  const list = await orders.forUser(s.sub);
  const spent = list.filter((o) => o.status !== "CANCELLED" && o.status !== "AWAITING_PAYMENT").reduce((n, o) => n + o.total, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-[var(--radius-card)] bg-ink-900 p-6 text-white">
        <p className="text-sm text-white/60">خوش آمدید</p>
        <h1 className="mt-1 text-2xl font-black">{s.name}</h1>
        <p className="ltr mt-1 inline-block text-sm text-white/60">{s.phone}</p>
      </section>
      <ul className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: Package, label: "تعداد سفارش‌ها", value: faNum(list.length) },
          { icon: Wallet, label: "مجموع خرید", value: toman(spent) },
          { icon: ShieldCheck, label: "وضعیت حساب", value: "فعال" },
        ].map(({ icon: Icon, label, value }) => (
          <li key={label} className="flex items-center gap-3 rounded-[var(--radius-card)] bg-white p-5">
            <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="size-5" aria-hidden /></span>
            <div><p className="text-xs text-ink-500">{label}</p><p className="font-extrabold">{value}</p></div>
          </li>
        ))}
      </ul>
      <section id="security" className="rounded-[var(--radius-card)] bg-white p-6">
        <h2 className="mb-2 font-extrabold">امنیت حساب</h2>
        <p className="text-sm leading-7 text-ink-500">
          نشست شما در کوکی امن (httpOnly) نگهداری می‌شود و برای جاوااسکریپت صفحه قابل خواندن نیست. رمز عبور با الگوریتم scrypt هش می‌شود و هیچ‌جا به‌صورت متن ساده ذخیره نمی‌شود.
        </p>
      </section>
      <Link href="/account/orders" className="inline-block text-sm font-bold text-brand-600">مشاهده‌ی همه‌ی سفارش‌ها ←</Link>
    </div>
  );
}
