import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { PartArt } from "@/components/product/PartArt";
import { CATEGORIES, categoryBySlug } from "@/lib/data/catalog-meta";
import { parseQuery } from "@/lib/query";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const cat = categoryBySlug((await params).slug);
  if (!cat) return {};
  return {
    title: `خرید ${cat.name}`,
    description: cat.description,
    alternates: { canonical: `/category/${cat.slug}` },
    openGraph: { title: `خرید ${cat.name} | لوازم یدکی مرادی`, description: cat.description },
  };
}

export default function CategoryPage({ params, searchParams }: PageProps<"/category/[slug]">) {
  return (
    <Suspense fallback={<Container><ListingSkeleton /></Container>}>
      <CategoryView params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryView({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const cat = categoryBySlug(slug);
  if (!cat) notFound();

  return (
    <Container>
      <Breadcrumbs items={[{ name: "محصولات", href: "/products" }, { name: cat.name }]} />
      <header className="mb-6 flex items-center gap-5 overflow-hidden rounded-[var(--radius-card)] bg-ink-900 p-6 text-white sm:p-8">
        <div className="flex-1">
          <h1 className="text-2xl font-black sm:text-3xl">{cat.name}</h1>
          <p className="mt-2 max-w-xl text-sm leading-7 text-white/65">{cat.description}</p>
        </div>
        <span className="hidden size-32 shrink-0 sm:block">
          <PartArt art={cat.art} title={cat.name} />
        </span>
      </header>
      <Suspense fallback={<ListingSkeleton />}>
        {searchParams.then((sp) => (
          <ProductListing query={parseQuery(sp, { category: cat.slug })} base={`/category/${cat.slug}`} lockCategory />
        ))}
      </Suspense>
    </Container>
  );
}
