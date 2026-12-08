import Link from "next/link";
import Form from "next/form";
import { ChevronDown, Phone, Search, Truck } from "lucide-react";
import { CATEGORIES } from "@/lib/data/catalog-meta";
import { PartArt } from "@/components/product/PartArt";
import { Container } from "@/components/ui/Container";
import { SITE } from "@/lib/utils";
import { Logo } from "./Logo";
import { AccountButton, CartButton, MobileMenu, WishlistLink } from "./HeaderClient";

const NAV = [
  { href: "/products?sort=discount", label: "پیشنهادهای ویژه" },
  { href: "/products?sort=newest", label: "جدیدترین‌ها" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/90 backdrop-blur-xl">
      <div className="hidden bg-ink-900 text-xs text-white/80 md:block">
        <Container className="flex h-9 items-center justify-between">
          <p className="flex items-center gap-2">
            <Truck className="size-4 text-brand-400" aria-hidden />
            ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان
          </p>
          <a href={`tel:${SITE.phoneRaw}`} className="flex items-center gap-2 hover:text-white">
            <Phone className="size-3.5" aria-hidden />
            مشاوره‌ی فنی: <span className="font-bold">{SITE.phone}</span>
          </a>
        </Container>
      </div>

      <Container className="flex h-18 items-center gap-3 md:gap-6">
        <MobileMenu categories={CATEGORIES.map(({ slug, name }) => ({ slug, name }))} nav={NAV} />
        <Logo />
        <Form action="/products" role="search" className="relative mx-auto hidden max-w-xl flex-1 md:block">
          <label htmlFor="site-search" className="sr-only">جستجوی قطعه</label>
          <input
            id="site-search"
            name="q"
            type="search"
            maxLength={80}
            placeholder="نام قطعه، برند یا کد فنی… (مثلاً لنت ۲۰۶)"
            className="h-12 w-full rounded-2xl border border-transparent bg-ink-50 ps-12 pe-4 text-sm text-ink-900 placeholder:text-ink-400 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          />
          <button type="submit" aria-label="جستجو" className="absolute inset-y-0 start-0 grid w-12 place-items-center text-ink-500 hover:text-brand-600">
            <Search className="size-5" aria-hidden />
          </button>
        </Form>
        <div className="ms-auto flex items-center gap-1 md:ms-0">
          <AccountButton />
          <WishlistLink />
          <CartButton />
        </div>
      </Container>

      <Container className="hidden h-12 items-center gap-1 text-sm md:flex">
        <div className="group relative">
          <button
            type="button"
            className="flex h-12 items-center gap-1.5 rounded-lg px-3 font-bold text-ink-900 hover:text-brand-600"
            aria-haspopup="true"
          >
            دسته‌بندی قطعات
            <ChevronDown className="size-4 transition group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden />
          </button>
          <div className="invisible absolute start-0 top-full w-[720px] translate-y-2 rounded-2xl border border-ink-100 bg-white p-3 opacity-0 shadow-2xl transition duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
            <ul className="grid grid-cols-3 gap-1">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-ink-50">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink-50 p-1.5">
                      <PartArt art={c.art} title={c.name} />
                    </span>
                    <span className="font-semibold text-ink-800">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <span className="mx-2 h-5 w-px bg-ink-200" aria-hidden />
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-ink-600 hover:text-ink-900">
            {n.label}
          </Link>
        ))}
      </Container>
    </header>
  );
}
