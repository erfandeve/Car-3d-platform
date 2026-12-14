import Link from "next/link";
import { getHeroProducts } from "@/lib/catalog";
import { HeroShell } from "./HeroShell";
import { HERO_CARS, HERO_CATEGORIES } from "./zones";

export async function Hero() {
  const products = await getHeroProducts(
    HERO_CATEGORIES,
    HERO_CARS.map((c) => c.id),
    6,
  );
  return (
    <HeroShell
      products={products}
      intro={
        <>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-brand-300 backdrop-blur">
            <span className="size-1.5 rounded-full bg-brand-500" aria-hidden />
            مرادی کار · فروشگاه لوازم یدکی در مشهد
          </p>
          <h1 className="text-[2rem] font-black leading-[1.25] tracking-tight sm:text-5xl sm:leading-[1.2]">
            لوازم یدکی <span className="text-brand-500">مرادی</span>
            <span className="mt-2 block text-lg font-bold text-white/80 sm:text-2xl">خرید لوازم یدکی ایران‌خودرو و سایپا در مشهد</span>
          </h1>
          <p className="mx-auto mt-3 hidden max-w-lg text-sm leading-7 text-white/60 sm:block">
            خودروی خود را انتخاب کنید و روی هر قسمت آن بزنید؛ کاپوت باز می‌شود، چرخ جدا می‌شود و فقط قطعه‌های سازگار با همان خودرو را می‌بینید.
          </p>
          <div className="mt-5 hidden justify-center gap-2 sm:flex">
            <Link href="/products" className="inline-flex h-11 items-center rounded-xl bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600">
              مشاهده‌ی همه‌ی قطعات
            </Link>
            <Link href="#find-by-car" className="inline-flex h-11 items-center rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10">
              جستجو بر اساس خودرو
            </Link>
          </div>
        </>
      }
    />
  );
}
