import type { MetadataRoute } from "next";
import { getAllProductSlugs } from "@/lib/catalog";
import { CATEGORIES } from "@/lib/data/catalog-meta";
import { SITE } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getAllProductSlugs();
  return [
    { url: SITE.url, changeFrequency: "daily", priority: 1 },
    { url: `${SITE.url}/lavazem-yadaki/saipa`, changeFrequency: "daily", priority: 0.95 },
    { url: `${SITE.url}/lavazem-yadaki/iran-khodro`, changeFrequency: "daily", priority: 0.95 },
    { url: `${SITE.url}/products`, changeFrequency: "daily", priority: 0.9 },
    ...CATEGORIES.map((c) => ({ url: `${SITE.url}/category/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${SITE.url}/product/${encodeURIComponent(p.slug)}`, lastModified: p.updated, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${SITE.url}/about`, priority: 0.3 },
    { url: `${SITE.url}/contact`, priority: 0.3 },
  ];
}
