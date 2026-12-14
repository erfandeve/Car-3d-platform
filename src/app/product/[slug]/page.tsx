import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BadgeCheck, Headset, RotateCcw, Star, Truck } from "lucide-react";
import { getAllProductSlugs, getProduct, getRelated } from "@/lib/catalog";
import { carBySlug, categoryBySlug } from "@/lib/data/catalog-meta";
import { toSummary } from "@/lib/data/types";
import { Container, SectionHeading } from "@/components/ui/Container";
import { Breadcrumbs, JsonLd } from "@/components/ui/Breadcrumbs";
import { Gallery } from "@/components/product/Gallery";
import { imageUrl } from "@/lib/images";
import { BuyBox } from "@/components/product/BuyBox";
import { Price } from "@/components/product/Price";
import { Rating } from "@/components/product/Rating";
import { ProductSlider } from "@/components/product/ProductSlider";
import { SITE, faNum } from "@/lib/utils";

export async function generateStaticParams() {
  return (await getAllProductSlugs()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const cat = categoryBySlug(p.category);
  const text = p.description || autoDescription(p, cat?.name ?? "لوازم یدکی");
  const desc = text.length > 155 ? `${text.slice(0, 150)}…` : text;
  return {
    title: p.partNumber ? `${p.name} | کد ${p.partNumber}` : `خرید ${p.name}`,
    description: desc,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: "website", title: p.name, description: desc, ...(p.images?.length ? { images: [imageUrl(p.images[0])] } : {}) },
  };
}

const REVIEWS = [
  { name: "رضا م.", rating: 5, text: "کاملاً اصل بود و با کد رهگیری چک کردم. بسته‌بندی هم عالی.", date: "۲ هفته پیش" },
  { name: "سارا ک.", rating: 4, text: "ارسال سریع بود. مشاوره‌ی تلفنی برای انتخاب قطعه خیلی کمک کرد.", date: "۱ ماه پیش" },
  { name: "مهدی ا.", rating: 5, text: "قیمت از بازار بهتر بود و دقیقاً روی ماشین نشست.", date: "۲ ماه پیش" },
];

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductView params={params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <Container aria-busy="true" aria-label="در حال بارگذاری">
      <div className="my-4 h-5 w-64 animate-pulse rounded bg-ink-100" />
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
        <div className="aspect-square animate-pulse rounded-[var(--radius-card)] bg-white" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 animate-pulse rounded bg-ink-100" />
          <div className="h-24 animate-pulse rounded-2xl bg-white" />
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    </Container>
  );
}

async function ProductView({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const cat = categoryBySlug(product.category)!;
  const related = await getRelated(product, 10);
  const summary = toSummary(product);
  const inStock = product.stock > 0;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          sku: product.partNumber || product.id,
          ...(product.partNumber ? { mpn: product.partNumber } : {}),
          ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
          category: cat.name,
          description: product.description || autoDescription(product, cat.name),
          url: `${SITE.url}/product/${product.slug}`,
          ...(product.images?.length ? { image: product.images.map((id) => `${SITE.url}${imageUrl(id)}`) } : {}),
          offers: {
            "@type": "Offer",
            priceCurrency: "IRR",
            price: product.price * 10, // تومان → ریال
            availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: SITE.name },
          },
        }}
      />
      <Container>
        <Breadcrumbs items={[{ name: cat.name, href: `/category/${cat.slug}` }, { name: product.name }]} />

        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          <Gallery art={product.art} name={product.name} images={product.images} />

          <div className="flex flex-col gap-5">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                {product.brand && (
                  <Link href={`/products?brand=${encodeURIComponent(product.brand)}`} className="ltr rounded-full bg-ink-900 px-2.5 py-1 font-bold text-white">
                    {product.brand}
                  </Link>
                )}
                {product.tags.includes("original") && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-bold text-success">
                    <BadgeCheck className="size-3.5" aria-hidden /> اصلی
                  </span>
                )}
                {product.partNumber && <span className="text-ink-500">کد فنی: <span className="ltr inline-block font-mono font-bold text-ink-800">{product.partNumber}</span></span>}
              </div>
              <h1 className="text-2xl font-black leading-[1.6] text-ink-900 sm:text-[1.7rem]">{product.name}</h1>
              <div className="mt-2 flex items-center gap-3">
                <Rating value={product.rating} count={product.reviews} />
                <a href="#reviews" className="text-xs text-ink-500 underline-offset-4 hover:underline">مشاهده‌ی نظرات</a>
              </div>
            </div>

            <div className="flex items-end justify-between rounded-2xl bg-white p-5">
              <div>
                <p className="mb-1 text-xs text-ink-500">قیمت</p>
                {inStock ? <Price price={product.price} compareAt={product.compareAt} size="lg" /> : <p className="text-lg font-bold text-ink-400">ناموجود</p>}
              </div>
              <p className={inStock ? "text-sm font-bold text-success" : "text-sm font-bold text-danger"}>
                {inStock ? (product.stock <= 5 ? `فقط ${faNum(product.stock)} عدد باقی مانده` : "موجود در انبار") : "ناموجود"}
              </p>
            </div>

            <BuyBox product={summary} />

            <ul className="grid grid-cols-2 gap-2 text-xs text-ink-600 sm:grid-cols-4">
              {[
                { icon: BadgeCheck, t: product.warranty || "ضمانت اصالت کالا" },
                { icon: Truck, t: "ارسال سریع" },
                { icon: RotateCcw, t: "۷ روز بازگشت" },
                { icon: Headset, t: "مشاوره‌ی نصب" },
              ].map(({ icon: Icon, t }) => (
                <li key={t} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5">
                  <Icon className="size-4 shrink-0 text-brand-500" aria-hidden />{t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <nav aria-label="بخش‌های محصول" className="sticky top-[7.5rem] z-20 mt-12 -mx-4 flex gap-1 overflow-x-auto border-b border-ink-200 bg-[var(--bg)]/95 px-4 backdrop-blur no-scrollbar sm:mx-0 sm:px-0">
          {[["#description", "توضیحات"], ["#specs", "مشخصات فنی"], ["#compat", "خودروهای سازگار"], ["#reviews", "نظرات"]].map(([h, l]) => (
            <a key={h} href={h} className="shrink-0 border-b-2 border-transparent px-4 py-3 text-sm font-bold text-ink-600 hover:border-brand-500 hover:text-ink-900">{l}</a>
          ))}
        </nav>

        <div className="grid gap-6 py-8 lg:grid-cols-2">
          <section id="description" className="scroll-mt-44 rounded-[var(--radius-card)] bg-white p-6">
            <h2 className="mb-3 text-lg font-extrabold">توضیحات</h2>
            <p className="text-sm leading-8 text-ink-600">{product.description || autoDescription(product, cat.name)}</p>
            {(product.origin || product.warranty) && (
              <p className="mt-3 text-sm leading-8 text-ink-600">
                {product.origin && <>کشور سازنده: <b className="text-ink-800">{product.origin}</b></>}
                {product.origin && product.warranty && " · "}
                {product.warranty && <>گارانتی: <b className="text-ink-800">{product.warranty}</b></>}
              </p>
            )}
          </section>
          <section id="specs" className="scroll-mt-44 rounded-[var(--radius-card)] bg-white p-6">
            <h2 className="mb-3 text-lg font-extrabold">مشخصات فنی</h2>
            <dl className="divide-y divide-ink-100 text-sm">
              {[["برند", product.brand], ["کد فنی", product.partNumber], ["کشور سازنده", product.origin], ...product.specs].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[40%_1fr] gap-3 py-2.5">
                  <dt className="text-ink-500">{k}</dt>
                  <dd className="font-medium text-ink-900">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section id="compat" className="scroll-mt-44 rounded-[var(--radius-card)] bg-white p-6">
            <h2 className="mb-3 text-lg font-extrabold">خودروهای سازگار</h2>
            {product.cars.length === 0 && <p className="text-sm leading-7 text-ink-500">برای اطمینان از سازگاری این قطعه با خودروی خود، با مشاوره‌ی فنی ما تماس بگیرید.</p>}
            <ul className="flex flex-wrap gap-2">
              {product.cars.map((c) => (
                <li key={c}>
                  <Link href={`/products?car=${c}&category=${product.category}`} className="block rounded-xl border border-ink-200 px-3 py-2 text-sm font-medium text-ink-700 hover:border-brand-500 hover:text-brand-600">
                    {carBySlug(c)?.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section id="reviews" className="scroll-mt-44 rounded-[var(--radius-card)] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold">نظرات خریداران</h2>
              <span className="flex items-center gap-1 text-sm"><Star className="size-4 fill-amber-400 text-amber-400" aria-hidden /><b>{faNum(product.rating)}</b><span className="text-ink-400">از {faNum(product.reviews)} نظر</span></span>
            </div>
            <ul className="space-y-4">
              {REVIEWS.map((r) => (
                <li key={r.name} className="rounded-xl bg-ink-50 p-4">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <b className="text-ink-800">{r.name} <span className="ms-1 font-normal text-success">خریدار</span></b>
                    <span className="text-ink-400">{r.date}</span>
                  </div>
                  <p className="text-sm leading-7 text-ink-600">{r.text}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {related.length > 0 && (
          <section className="mt-6">
            <SectionHeading title="قطعات مرتبط و سازگار" />
            <ProductSlider products={related} label="قطعات مرتبط" />
          </section>
        )}
      </Container>
    </>
  );
}

/** توضیح پیش‌فرض (برای کالاهایی که توضیحات ندارند) – شامل کلمات کلیدی محلی */
function autoDescription(p: { name: string; brand: string; cars: string[] }, catName: string) {
  const cars = p.cars.map((c) => carBySlug(c)?.name).filter(Boolean);
  return `خرید ${p.name}${p.brand ? ` برند ${p.brand}` : ""}${cars.length ? ` مناسب ${cars.join("، ")}` : ""} از دسته‌ی ${catName}، با ضمانت اصالت کالا و بهترین قیمت از فروشگاه لوازم یدکی مرادی (مرادی کار) در مشهد؛ ارسال سریع به سراسر ایران.`;
}
