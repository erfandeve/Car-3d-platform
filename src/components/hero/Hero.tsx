import Link from "next/link";
import { ShieldCheck, Truck, Wrench } from "lucide-react";
import { getProductsByCategories } from "@/lib/catalog";
import { HeroShell } from "./HeroShell";
import { HERO_CATEGORIES } from "./zones";

export async function Hero() {
  const products = await getProductsByCategories(HERO_CATEGORIES, 6);
  return (
    <HeroShell
      products={products}
      intro={
        <>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-brand-300 backdrop-blur">
            <span className="size-1.5 rounded-full bg-brand-500" aria-hidden />
            فروشگاه آنلاین لوازم یدکی خودرو
          </p>
          <h1 className="text-[2rem] font-black leading-[1.25] tracking-tight sm:text-5xl sm:leading-[1.2]">
            لوازم یدکی <span className="text-brand-500">مرادی</span>
            <span className="mt-2 block text-lg font-bold text-white/80 sm:text-2xl">قطعه‌ی درست، برای خودروی شما</span>
          </h1>
          <p className="mt-4 hidden max-w-sm text-sm leading-7 text-white/60 sm:block">
            روی هر قسمت خودرو بزنید؛ کاپوت باز می‌شود، چرخ جدا می‌شود و قطعه‌های همان بخش را می‌بینید. اصالت کالا تضمینی است.
          </p>
          <div className="mt-6 hidden flex-wrap gap-2 sm:flex">
            <Link href="/products" className="inline-flex h-11 items-center rounded-xl bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600">
              مشاهده‌ی همه‌ی قطعات
            </Link>
            <Link href="#find-by-car" className="inline-flex h-11 items-center rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10">
              جستجو بر اساس خودرو
            </Link>
          </div>
          <ul className="mt-8 hidden gap-5 text-xs text-white/55 lg:flex">
            <li className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-brand-400" aria-hidden />ضمانت اصالت</li>
            <li className="flex items-center gap-1.5"><Truck className="size-4 text-brand-400" aria-hidden />ارسال به سراسر ایران</li>
            <li className="flex items-center gap-1.5"><Wrench className="size-4 text-brand-400" aria-hidden />مشاوره‌ی فنی رایگان</li>
          </ul>
        </>
      }
    />
  );
}
