import Link from "next/link";
import { Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { CATEGORIES } from "@/lib/data/catalog-meta";
import { Container } from "@/components/ui/Container";
import { SITE } from "@/lib/utils";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-20 bg-ink-950 text-white/70">
      <Container className="grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo dark />
          <p className="mt-4 text-sm leading-7">
            لوازم یدکی مرادی از سال ۱۳۶۸ در بازار لوازم یدکی تهران؛ حالا با فروشگاه اینترنتی، همان قطعه‌ی اصل و همان مشاوره‌ی صادقانه را به سراسر ایران می‌رسانیم.
          </p>
          <ul className="mt-5 space-y-2.5 text-sm">
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-brand-400" aria-hidden />{SITE.address}</li>
            <li className="flex items-center gap-2"><Phone className="size-4 text-brand-400" aria-hidden /><a href={`tel:${SITE.phoneRaw}`} className="hover:text-white">{SITE.phone}</a></li>
            <li className="flex items-center gap-2"><Clock className="size-4 text-brand-400" aria-hidden />شنبه تا پنجشنبه، ۹ تا ۱۹</li>
          </ul>
        </div>
        <nav aria-label="دسته‌بندی‌ها" className="md:col-span-3">
          <h2 className="mb-4 text-sm font-bold text-white">دسته‌بندی‌ها</h2>
          <ul className="grid grid-cols-2 gap-2 text-sm md:grid-cols-1">
            {CATEGORIES.slice(0, 8).map((c) => (
              <li key={c.slug}><Link href={`/category/${c.slug}`} className="hover:text-white">{c.name}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="راهنما" className="md:col-span-2">
          <h2 className="mb-4 text-sm font-bold text-white">راهنمای خرید</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white">درباره ما</Link></li>
            <li><Link href="/contact" className="hover:text-white">تماس با ما</Link></li>
            <li><Link href="/account/orders" className="hover:text-white">پیگیری سفارش</Link></li>
            <li><Link href="/products" className="hover:text-white">همه‌ی محصولات</Link></li>
          </ul>
        </nav>
        <div className="md:col-span-3">
          <h2 className="mb-4 text-sm font-bold text-white">نمادهای اعتماد</h2>
          <div className="flex gap-3">
            {/* جایگاه نماد اعتماد الکترونیکی و ساماندهی — پس از دریافت، کد رسمی جایگزین شود */}
            <div className="grid size-24 place-items-center rounded-2xl border border-white/10 bg-white/5 text-center text-[11px]">
              <span><ShieldCheck className="mx-auto mb-1 size-7 text-brand-400" aria-hidden />اینماد</span>
            </div>
            <div className="grid size-24 place-items-center rounded-2xl border border-white/10 bg-white/5 text-center text-[11px]">
              <span><ShieldCheck className="mx-auto mb-1 size-7 text-white/50" aria-hidden />ساماندهی</span>
            </div>
          </div>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/50 sm:flex-row">
          <p>© {SITE.name}. تمامی حقوق محفوظ است.</p>
          <p>
            مدل سه‌بعدی پژو ۴۰۵:{" "}
            <a
              href="https://sketchfab.com/3d-models/peugeot-405-glx-1987-3cecab982cd14218b5447f69cb0603fb"
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-2 hover:text-white hover:underline"
            >
              Mpgs Studios
            </a>{" "}
            (
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer license"
              className="underline-offset-2 hover:text-white hover:underline"
              dir="ltr"
            >
              CC BY 4.0
            </a>
            )
          </p>
          <p>پرداخت امن · ضمانت اصالت کالا · ۷ روز ضمانت بازگشت</p>
        </Container>
      </div>
    </footer>
  );
}
