"use client";

import Link from "next/link";
import Form from "next/form";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { useCart, cartCount } from "@/store/cart";
import { useAuth, useWishlist } from "@/store/misc";
import { cn, faNum } from "@/lib/utils";
import { Logo } from "./Logo";

const iconBtn = "relative grid size-11 place-items-center rounded-xl text-ink-700 transition hover:bg-ink-50 hover:text-ink-900";

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -top-0.5 -end-0.5 grid min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-bold leading-5 text-white ring-2 ring-white">
      {faNum(n)}
    </span>
  );
}

export function CartButton() {
  const n = useCart((s) => cartCount(s.lines));
  const open = useCart((s) => s.openDrawer);
  return (
    <button type="button" className={iconBtn} onClick={() => open(true)} aria-label={`سبد خرید، ${n} کالا`}>
      <ShoppingCart className="size-5.5" aria-hidden />
      <Badge n={n} />
    </button>
  );
}

export function WishlistLink() {
  const n = useWishlist((s) => s.items.length);
  return (
    <Link href="/wishlist" className={cn(iconBtn, "hidden sm:grid")} aria-label="علاقه‌مندی‌ها">
      <Heart className="size-5.5" aria-hidden />
      <Badge n={n} />
    </Link>
  );
}

export function AccountButton() {
  const user = useAuth((s) => s.user);
  const loaded = useAuth((s) => s.loaded);
  if (user) {
    return (
      <>
        {user.admin && (
          <Link href="/admin" className="hidden h-11 items-center rounded-xl bg-ink-900 px-3 text-sm font-bold text-white hover:bg-ink-800 sm:flex">
            پنل مدیریت
          </Link>
        )}
        <Link href="/account" aria-label={`حساب کاربری ${user.name}`} className="hidden h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink-800 hover:bg-ink-50 sm:flex">
          <span className="grid size-7 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
            {user.name.slice(0, 1)}
          </span>
          <span className="max-w-24 truncate">{user.name}</span>
        </Link>
      </>
    );
  }
  return (
    <Link
      href="/login"
      className={cn(
        "hidden h-11 items-center gap-2 rounded-xl border border-ink-200 px-4 text-sm font-semibold text-ink-800 transition hover:border-ink-400 sm:flex",
        !loaded && "opacity-0",
      )}
    >
      <User className="size-4.5" aria-hidden />
      ورود | ثبت‌نام
    </Link>
  );
}

export function MobileMenu({
  categories,
  nav,
}: {
  categories: { slug: string; name: string }[];
  nav: { href: string; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const user = useAuth((s) => s.user);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button type="button" className={cn(iconBtn, "md:hidden")} onClick={() => setOpen(true)} aria-label="منو" aria-expanded={open}>
        <Menu className="size-6" aria-hidden />
      </button>
      <div className={cn("fixed inset-0 z-50 md:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <div className={cn("absolute inset-0 bg-ink-950/50 transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <nav
          aria-label="منوی اصلی"
          onClick={(e) => {
            // بستن منو با انتخاب هر لینک
            if ((e.target as HTMLElement).closest("a")) setOpen(false);
          }}
          onSubmit={() => setOpen(false)}
          className={cn(
            "absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-white p-5 shadow-2xl transition-transform duration-300",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="mb-5 flex items-center justify-between">
            <Logo />
            <button type="button" className={iconBtn} onClick={() => setOpen(false)} aria-label="بستن منو">
              <X className="size-6" aria-hidden />
            </button>
          </div>
          <Form action="/products" role="search" className="relative mb-5">
            <input name="q" type="search" maxLength={80} placeholder="جستجوی قطعه…" aria-label="جستجوی قطعه"
              className="h-12 w-full rounded-xl bg-ink-50 ps-11 pe-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            <Search className="pointer-events-none absolute start-3.5 top-3.5 size-5 text-ink-400" aria-hidden />
          </Form>
          <p className="mb-2 text-xs font-bold text-ink-400">دسته‌بندی‌ها</p>
          <ul className="mb-5 grid grid-cols-2 gap-1.5">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="block rounded-lg bg-ink-50 px-3 py-2.5 text-sm font-medium text-ink-800">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="space-y-1 border-t border-ink-100 pt-4">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block rounded-lg px-2 py-2.5 font-medium text-ink-700">{n.label}</Link>
              </li>
            ))}
            <li><Link href="/wishlist" className="block rounded-lg px-2 py-2.5 font-medium text-ink-700">علاقه‌مندی‌ها</Link></li>
          </ul>
          <Link href={user ? "/account" : "/login"} className="mt-auto flex h-12 items-center justify-center gap-2 rounded-xl bg-ink-900 font-bold text-white">
            <User className="size-5" aria-hidden />
            {user ? "حساب کاربری" : "ورود | ثبت‌نام"}
          </Link>
        </nav>
      </div>
    </>
  );
}
