import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Headset, ShieldCheck, Truck } from "lucide-react";
import { Hero } from "@/components/hero/Hero";
import { CarFinder } from "@/components/home/CarFinder";
import { ProductSlider } from "@/components/product/ProductSlider";
import { PartArt } from "@/components/product/PartArt";
import { Container, SectionHeading } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/Breadcrumbs";
import { CATEGORIES } from "@/lib/data/catalog-meta";
import { getBrands, getCategoryCounts, getCollection } from "@/lib/catalog";
import { SITE, faNum } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [best, discounted, fresh, counts, brands] = await Promise.all([
    getCollection("bestseller", 10),
    getCollection("discount", 10),
    getCollection("new", 10),
    getCategoryCounts(),
    getBrands(),
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "AutoPartsStore",
              "@id": `${SITE.url}/#store`,
              name: SITE.name,
              alternateName: SITE.alternateNames,
              description: SITE.description,
              url: SITE.url,
              logo: `${SITE.url}/brand/icon-512.png`,
              image: `${SITE.url}/opengraph-image.jpg`,
              priceRange: "$$",
              currenciesAccepted: "IRR",
              ...(SITE.phoneRaw ? { telephone: SITE.phoneRaw } : {}),
              address: {
                "@type": "PostalAddress",
                ...(SITE.address ? { streetAddress: SITE.address } : {}),
                addressLocality: SITE.city,
                addressRegion: SITE.region,
                addressCountry: "IR",
              },
              areaServed: [{ "@type": "City", name: "مشهد" }, { "@type": "Country", name: "ایران" }],
              brand: ["ایران‌خودرو", "سایپا"],
            },
            {
              "@type": "WebSite",
              "@id": `${SITE.url}/#website`,
              url: SITE.url,
              name: "لوازم یدکی مرادی",
              alternateName: SITE.alternateNames,
              inLanguage: "fa-IR",
              publisher: { "@id": `${SITE.url}/#store` },
              potentialAction: {
                "@type": "SearchAction",
                target: `${SITE.url}/products?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            },
            {
              "@type": "FAQPage",
              mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
            },
          ],
        }}
      />
      <Hero />
      <CarFinder />

      <Container className="mt-14">
        <SectionHeading eyebrow="دسته‌بندی قطعات" title="هر قطعه‌ای که خودروی شما لازم دارد" />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/category/${c.slug}`}
                className="group flex h-full flex-col items-center gap-2 rounded-[var(--radius-card)] border border-ink-100 bg-white p-4 text-center transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg"
              >
                <span className="size-20 transition duration-300 group-hover:scale-110">
                  <PartArt art={c.art} title={c.name} />
                </span>
                <span className="text-sm font-bold text-ink-900">{c.name}</span>
                <span className="text-[11px] text-ink-400">{faNum(counts[c.slug] ?? 0)} کالا</span>
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/products"
              className="flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] bg-ink-900 p-4 text-center text-white transition hover:bg-brand-500"
            >
              <ArrowLeft className="size-6" aria-hidden />
              <span className="text-sm font-bold">همه‌ی محصولات</span>
            </Link>
          </li>
        </ul>
      </Container>

      <Container className="mt-16">
        <SectionHeading
          eyebrow="انتخاب مشتری‌ها"
          title="پرفروش‌ترین قطعات"
          action={<Link href="/products?sort=popular" className="flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700">مشاهده‌ی همه <ArrowLeft className="size-4" aria-hidden /></Link>}
        />
        <ProductSlider products={best} label="پرفروش‌ترین قطعات" />
      </Container>

      <Container className="mt-16 grid gap-4 md:grid-cols-2">
        <Promo
          href="/category/filters"
          eyebrow="سرویس دوره‌ای"
          title="روغن و فیلتر، یک‌جا"
          text="با کد SERVICE15 روی سفارش‌های سرویس دوره‌ای ۱۵٪ تخفیف بگیرید."
          art="oil"
          tone="dark"
        />
        <Promo
          href="/category/brakes"
          eyebrow="ایمنی اول"
          title="لنت و دیسک ترمز اصلی"
          text="TRW، برمبو و ATE با ضمانت اصالت و مشاوره‌ی نصب."
          art="brake-disc"
          tone="brand"
        />
      </Container>

      <Container className="mt-16">
        <SectionHeading
          eyebrow="فرصت محدود"
          title="تخفیف‌های ویژه"
          action={<Link href="/products?sort=discount" className="flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700">مشاهده‌ی همه <ArrowLeft className="size-4" aria-hidden /></Link>}
        />
        <ProductSlider products={discounted} label="تخفیف‌های ویژه" />
      </Container>

      <Container className="mt-16">
        <SectionHeading eyebrow="تازه رسیده" title="جدیدترین قطعات" />
        <ProductSlider products={fresh} label="جدیدترین قطعات" />
      </Container>

      <Container className="mt-16">
        <h2 className="mb-5 text-center text-sm font-bold text-ink-500">برندهای معتبری که عرضه می‌کنیم</h2>
        <ul className="flex flex-wrap justify-center gap-2">
          {brands.map((b) => (
            <li key={b}>
              <Link href={`/products?brand=${encodeURIComponent(b)}`} className="ltr block rounded-xl border border-ink-100 bg-white px-4 py-2.5 text-sm font-bold text-ink-600 transition hover:border-ink-300 hover:text-ink-900">
                {b}
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      <Container className="mt-16">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: BadgeCheck, t: "ضمانت اصالت کالا", d: "همه‌ی قطعات با کد رهگیری و فاکتور رسمی" },
            { icon: Truck, t: "ارسال سریع", d: "مشهد همان روز، سایر شهرها ۲ تا ۵ روز" },
            { icon: Headset, t: "مشاوره‌ی فنی", d: "قبل از خرید، قطعه‌ی درست را با هم پیدا کنیم" },
            { icon: ShieldCheck, t: "پرداخت امن", d: "درگاه بانکی معتبر و ۷ روز ضمانت بازگشت" },
          ].map(({ icon: Icon, t, d }) => (
            <li key={t} className="flex items-start gap-3 rounded-[var(--radius-card)] bg-white p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="size-5.5" aria-hidden />
              </span>
              <div>
                <h3 className="font-bold text-ink-900">{t}</h3>
                <p className="mt-1 text-sm leading-6 text-ink-500">{d}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>

      <Container className="mt-16">
        <article className="rounded-[var(--radius-card)] bg-white p-6 text-sm leading-8 text-ink-600 sm:p-8">
          <h2 className="mb-3 text-xl font-extrabold text-ink-900">خرید لوازم یدکی در مشهد از مرادی کار</h2>
          <p>
            <strong>لوازم یدکی مرادی</strong> که با نام <strong>مرادی کار</strong> هم شناخته می‌شود، فروشگاه تخصصی لوازم یدکی خودرو در مشهد است.
            در این فروشگاه اینترنتی می‌توانید قطعات اصلی و استاندارد خودروهای ایران‌خودرو و سایپا را با ضمانت اصالت کالا و قیمت مناسب بخرید؛
            از فیلتر روغن، شمع و تسمه تایم تا لنت ترمز، کمک‌فنر، باتری و چراغ جلو. کافی است خودروی خود را انتخاب کنید تا فقط قطعات سازگار را ببینید.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <section>
              <h3 className="mb-2 text-base font-extrabold text-ink-900">خرید لوازم یدکی سایپا در مشهد</h3>
              <p>
                قطعات پراید، سایپا ۱۱۱ و تیبا را از مرادی کار تهیه کنید. همه‌ی{" "}
                <Link href="/lavazem-yadaki/saipa" className="font-bold text-brand-600 hover:underline">لوازم یدکی سایپا</Link>{" "}
                با ضمانت اصالت عرضه می‌شوند و سفارش‌های داخل مشهد همان روز ارسال می‌شوند.
              </p>
            </section>
            <section>
              <h3 className="mb-2 text-base font-extrabold text-ink-900">لوازم یدکی ایران‌خودرو در مشهد</h3>
              <p>
                برای پژو ۲۰۶، پژو ۴۰۵، پارس، سمند و دنا، فهرست کامل{" "}
                <Link href="/lavazem-yadaki/iran-khodro" className="font-bold text-brand-600 hover:underline">لوازم یدکی ایران‌خودرو</Link>{" "}
                را ببینید؛ از قطعات موتور و جلوبندی تا ترمز، خنک‌کاری و برق خودرو.
              </p>
            </section>
          </div>

          <h2 className="mb-3 mt-8 text-lg font-extrabold text-ink-900">پرسش‌های پرتکرار</h2>
          <dl className="divide-y divide-ink-100">
            {FAQ.map(([q, a]) => (
              <div key={q} className="py-3">
                <dt className="font-bold text-ink-900">{q}</dt>
                <dd className="mt-1">{a}</dd>
              </div>
            ))}
          </dl>
        </article>
      </Container>
    </>
  );
}

const FAQ: [string, string][] = [
  ["مرادی کار کجاست؟", "لوازم یدکی مرادی (مرادی کار) در شهر مشهد فعالیت می‌کند و علاوه بر فروش حضوری، از طریق همین فروشگاه اینترنتی به سراسر ایران قطعه ارسال می‌کند."],
  ["آیا لوازم یدکی سایپا در مشهد را می‌توانم آنلاین بخرم؟", "بله؛ قطعات پراید، سایپا ۱۱۱ و تیبا را می‌توانید آنلاین سفارش دهید. سفارش‌های داخل مشهد با پیک همان روز و سایر شهرها با پست یا تیپاکس ارسال می‌شوند."],
  ["آیا قطعات اصل هستند؟", "همه‌ی کالاها با ضمانت اصالت عرضه می‌شوند و تا ۷ روز پس از تحویل، کالای نصب‌نشده با بسته‌بندی سالم قابل بازگشت است."],
  ["چطور قطعه‌ی سازگار با خودروی خودم را پیدا کنم؟", "در صفحه‌ی اصلی خودروی خود را انتخاب کنید یا از منوی ایران‌خودرو و سایپا، مدل خودرو را بزنید تا فقط قطعات سازگار نمایش داده شوند."],
];

function Promo({ href, eyebrow, title, text, art, tone }: { href: string; eyebrow: string; title: string; text: string; art: "oil" | "brake-disc"; tone: "dark" | "brand" }) {
  return (
    <Link
      href={href}
      className={`group relative flex min-h-52 items-center overflow-hidden rounded-[var(--radius-card)] p-7 ${tone === "dark" ? "bg-ink-900 text-white" : "bg-brand-500 text-white"}`}
    >
      <div className="relative z-10 max-w-[60%]">
        <p className="text-xs font-bold opacity-70">{eyebrow}</p>
        <h3 className="mt-1 text-2xl font-black">{title}</h3>
        <p className="mt-2 text-sm leading-6 opacity-80">{text}</p>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold">خرید <ArrowLeft className="size-4 transition group-hover:-translate-x-1" aria-hidden /></span>
      </div>
      <span className="absolute -end-6 bottom-0 size-52 opacity-95 transition duration-500 group-hover:scale-105 group-hover:-rotate-6">
        <PartArt art={art} title={title} />
      </span>
    </Link>
  );
}
