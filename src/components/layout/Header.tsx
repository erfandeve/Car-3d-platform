import Link from "next/link";
import Form from "next/form";
import { Phone, Search, Truck } from "lucide-react";
import { CATEGORIES } from "@/lib/data/catalog-meta";
import { getMakerMenu } from "@/lib/catalog";
import { Container } from "@/components/ui/Container";
import { SITE } from "@/lib/utils";
import { Logo } from "./Logo";
import { MakerMenu } from "./MakerMenu";
import { AccountButton, CartButton, MobileMenu, WishlistLink } from "./HeaderClient";

const NAV = [
  { href: "/products?sort=discount", label: "پیشنهادهای ویژه" },
  { href: "/products?sort=newest", label: "جدیدترین‌ها" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
];

export async function Header() {
  const makers = await getMakerMenu();
  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/90 backdrop-blur-xl">
      <div className="hidden bg-ink-900 text-xs text-white/80 md:block">
        <Container className="flex h-9 items-center justify-between">
          <p className="flex items-center gap-2">
            <Truck className="size-4 text-brand-400" aria-hidden />
            ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان
          </p>
          {SITE.phoneRaw && (
          <a href={`tel:${SITE.phoneRaw}`} className="flex items-center gap-2 hover:text-white">
            <Phone className="size-3.5" aria-hidden />
            مشاوره‌ی فنی: <span className="font-bold">{SITE.phone}</span>
          </a>
          )}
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
        {makers.map((m) => (
          <MakerMenu key={m.slug} maker={m} />
        ))}
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-ink-600 hover:text-ink-900">
            {n.label}
          </Link>
        ))}
      </Container>
    </header>
  );
}
