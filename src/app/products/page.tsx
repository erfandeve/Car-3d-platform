import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { parseQuery } from "@/lib/query";

export const metadata: Metadata = {
  title: "همه‌ی محصولات",
  description: "فهرست کامل لوازم یدکی خودرو در فروشگاه مرادی؛ فیلتر بر اساس خودرو، برند، قیمت و موجودی.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <Container>
      <Breadcrumbs items={[{ name: "محصولات" }]} />
      <h1 className="mb-6 text-2xl font-black text-ink-900">همه‌ی محصولات</h1>
      <Suspense fallback={<ListingSkeleton />}>
        {searchParams.then((sp) => (
          <ProductListing query={parseQuery(sp)} base="/products" />
        ))}
      </Suspense>
    </Container>
  );
}
