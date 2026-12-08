import "server-only";
import { PRODUCTS } from "./data/products";
import { CATEGORIES } from "./data/catalog-meta";
import { toSummary, type CategorySlug, type Product, type ProductSummary } from "./data/types";

/**
 * لایه‌ی دسترسی به داده‌ی کاتالوگ.
 * امروز از داده‌ی محلی می‌خواند؛ برای اتصال به بک‌اند کافی است بدنه‌ی این توابع با fetch
 * به API جایگزین شود. خروجی‌ها با 'use cache' کش و در صفحات استاتیک پیش‌رندر می‌شوند.
 */

import type { ProductQuery } from "./catalog-shared";
export { SORTS, type ProductQuery, type SortKey } from "./catalog-shared";

const normalize = (s: string) =>
  s.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/‌/g, " ").trim();

export async function getProducts(query: ProductQuery) {
  "use cache";
  const perPage = query.perPage ?? 12;
  let list = PRODUCTS.slice();

  if (query.category) list = list.filter((p) => p.category === query.category);
  if (query.car) list = list.filter((p) => p.cars.includes(query.car!));
  if (query.q) {
    const terms = normalize(query.q).split(/\s+/).filter(Boolean);
    list = list.filter((p) => {
      const hay = normalize(`${p.name} ${p.brand} ${p.partNumber} ${categoryName(p.category)}`);
      return terms.every((t) => hay.includes(t));
    });
  }

  // برندهای موجود قبل از اعمال فیلتر برند (برای نمایش در فیلترها)
  const brandFacet = [...new Set(list.map((p) => p.brand))].sort();

  if (query.brands?.length) list = list.filter((p) => query.brands!.includes(p.brand));
  if (query.min != null) list = list.filter((p) => p.price >= query.min!);
  if (query.max != null) list = list.filter((p) => p.price <= query.max!);
  if (query.inStock) list = list.filter((p) => p.stock > 0);

  const sort = query.sort ?? "popular";
  const disc = (p: Product) => (p.compareAt ? (p.compareAt - p.price) / p.compareAt : 0);
  list.sort((a, b) => {
    switch (sort) {
      case "newest": return b.createdAt.localeCompare(a.createdAt);
      case "price-asc": return a.price - b.price;
      case "price-desc": return b.price - a.price;
      case "discount": return disc(b) - disc(a);
      default: return b.reviews * b.rating - a.reviews * a.rating;
    }
  });

  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, query.page ?? 1), pages);
  const items = list.slice((page - 1) * perPage, page * perPage).map(toSummary);
  return { items, total, page, pages, brandFacet };
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  "use cache";
  return PRODUCTS.find((p) => p.slug === slug);
}

export async function getAllProductSlugs() {
  "use cache";
  return PRODUCTS.map((p) => ({ slug: p.slug, updated: p.createdAt }));
}

export async function getRelated(product: Product, limit = 8): Promise<ProductSummary[]> {
  "use cache";
  const same = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category);
  const compatible = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category !== product.category && p.cars.some((c) => product.cars.includes(c)),
  );
  return [...same, ...compatible].slice(0, limit).map(toSummary);
}

export async function getCollection(kind: "bestseller" | "new" | "discount", limit = 10) {
  "use cache";
  let list: Product[];
  if (kind === "discount") {
    list = PRODUCTS.filter((p) => p.compareAt).sort(
      (a, b) => (b.compareAt! - b.price) / b.compareAt! - (a.compareAt! - a.price) / a.compareAt!,
    );
  } else {
    list = PRODUCTS.filter((p) => p.tags.includes(kind));
  }
  return list.slice(0, limit).map(toSummary);
}

/** محصولات هر دسته برای پنل قطعات هیروی سه‌بعدی */
export async function getProductsByCategories(slugs: CategorySlug[], perCategory = 6) {
  "use cache";
  const out: Record<string, ProductSummary[]> = {};
  for (const slug of slugs) {
    out[slug] = PRODUCTS.filter((p) => p.category === slug)
      .sort((a, b) => b.reviews - a.reviews)
      .slice(0, perCategory)
      .map(toSummary);
  }
  return out;
}

export async function getCategoryCounts() {
  "use cache";
  return Object.fromEntries(CATEGORIES.map((c) => [c.slug, PRODUCTS.filter((p) => p.category === c.slug).length]));
}

export async function getBrands() {
  "use cache";
  return [...new Set(PRODUCTS.map((p) => p.brand))].sort();
}

function categoryName(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? "";
}

/** فقط سمت سرور: دسترسی مستقیم برای محاسبه‌ی قیمت نهایی سفارش (هرگز به قیمت کلاینت اعتماد نکنید) */
export function findProductById(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}
