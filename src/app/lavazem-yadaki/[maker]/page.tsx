import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs, JsonLd } from "@/components/ui/Breadcrumbs";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { carsOfMaker } from "@/lib/data/catalog-meta";
import { parseQuery } from "@/lib/query";
import { SITE } from "@/lib/utils";

/** SEO-Landingpages „Ersatzteile <Hersteller> in Maschhad“ (Persisch transliterierte URLs). */
const PAGES = {
  saipa: {
    maker: "saipa",
    name: "سایپا",
    title: "خرید لوازم یدکی سایپا در مشهد",
    description:
      "خرید لوازم یدکی سایپا در مشهد از مرادی کار (لوازم یدکی مرادی): قطعات پراید، سایپا ۱۱۱ و تیبا با ضمانت اصالت، قیمت مناسب و ارسال همان روز در مشهد.",
  },
  "iran-khodro": {
    maker: "ikco",
    name: "ایران‌خودرو",
    title: "خرید لوازم یدکی ایران‌خودرو در مشهد",
    description:
      "خرید لوازم یدکی ایران‌خودرو در مشهد از مرادی کار (لوازم یدکی مرادی): قطعات پژو ۲۰۶، ۴۰۵، پارس، سمند و دنا با ضمانت اصالت و ارسال سریع.",
  },
} as const;
type Key = keyof typeof PAGES;
const pageOf = (k: string) => (k in PAGES ? PAGES[k as Key] : undefined);

export function generateStaticParams() {
  return Object.keys(PAGES).map((maker) => ({ maker }));
}

export async function generateMetadata({ params }: PageProps<"/lavazem-yadaki/[maker]">): Promise<Metadata> {
  const { maker } = await params;
  const p = pageOf(maker);
  if (!p) return {};
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `/lavazem-yadaki/${maker}` },
    openGraph: { title: `${p.title} | مرادی کار`, description: p.description },
  };
}

export default function MakerLanding({ params, searchParams }: PageProps<"/lavazem-yadaki/[maker]">) {
  return (
    <Suspense fallback={<Container><ListingSkeleton /></Container>}>
      <View params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function View({ params, searchParams }: { params: Promise<{ maker: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { maker } = await params;
  const p = pageOf(maker);
  if (!p) notFound();
  const cars = carsOfMaker(p.maker);
  const carNames = cars.map((c) => c.name).join("، ");

  return (
    <Container>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: p.title,
          description: p.description,
          url: `${SITE.url}/lavazem-yadaki/${maker}`,
          isPartOf: { "@id": `${SITE.url}/#website` },
          about: { "@id": `${SITE.url}/#store` },
        }}
      />
      <Breadcrumbs items={[{ name: "محصولات", href: "/products" }, { name: `لوازم یدکی ${p.name}` }]} />
      <header className="mb-6 rounded-[var(--radius-card)] bg-ink-900 p-6 text-white sm:p-8">
        <h1 className="text-2xl font-black sm:text-3xl">{p.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/70">
          لوازم یدکی مرادی (مرادی کار) در مشهد، قطعات اصلی و استاندارد خودروهای {p.name} ({carNames}) را با ضمانت اصالت کالا عرضه می‌کند.
          سفارش‌های داخل مشهد همان روز با پیک و سایر شهرها با پست یا تیپاکس ارسال می‌شوند.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {cars.map((c) => (
            <li key={c.slug}>
              <Link href={`/products?car=${c.slug}`} className="block rounded-full border border-white/15 px-3 py-1 text-xs font-bold text-white/85 hover:border-brand-400 hover:text-white">
                لوازم یدکی {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </header>
      <Suspense fallback={<ListingSkeleton />}>
        {searchParams.then((sp) => (
          <ProductListing query={parseQuery(sp, { maker: p.maker })} base={`/lavazem-yadaki/${maker}`} />
        ))}
      </Suspense>
    </Container>
  );
}
