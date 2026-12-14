import "server-only";
import { cacheTag } from "next/cache";
import { db } from "./server/db";
import type { Product as ProductRow } from "@/generated/prisma/client";
import { CATEGORIES, MAKERS, carsOfMaker } from "./data/catalog-meta";
import { toSummary, type CategorySlug, type Product, type ProductSummary } from "./data/types";

/**
 * لایه‌ی دسترسی به داده‌ی کاتالوگ (PostgreSQL از طریق Prisma).
 * خروجی‌ها با 'use cache' و تگ «products» کش می‌شوند؛ هر تغییر در پنل مدیریت
 * با updateTag("products") کش را فوراً باطل می‌کند.
 */
export const PRODUCTS_TAG = "products";

export function toProduct(r: ProductRow): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    brand: r.brand,
    category: r.category as CategorySlug,
    price: r.price,
    compareAt: r.compareAt ?? undefined,
    stock: r.stock,
    rating: r.rating,
    reviews: r.reviews,
    partNumber: r.partNumber,
    cars: r.cars,
    origin: r.origin,
    warranty: r.warranty,
    art: r.art as Product["art"],
    specs: (r.specs as [string, string][]) ?? [],
    description: r.description,
    tags: r.tags as Product["tags"],
    images: r.images,
    createdAt: r.createdAt.toISOString(),
  };
}

/** همه‌ی محصولات فعال؛ کاتالوگ کوچک است و فیلترها روی همین فهرست کش‌شده اعمال می‌شوند. */
async function loadProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const rows = await db.product.findMany({ where: { active: true }, orderBy: { id: "asc" } });
  return rows.map(toProduct);
}

import type { ProductQuery } from "./catalog-shared";
export { SORTS, type ProductQuery, type SortKey } from "./catalog-shared";

const normalize = (s: string) =>
  s.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/‌/g, " ").trim();

export async function getProducts(query: ProductQuery) {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const PRODUCTS = await loadProducts();
  const perPage = query.perPage ?? 12;
  let list = PRODUCTS.slice();

  if (query.category) list = list.filter((p) => p.category === query.category);
  if (query.car) list = list.filter((p) => p.cars.includes(query.car!));
  if (query.maker) {
    const cars = new Set(carsOfMaker(query.maker).map((c) => c.slug));
    list = list.filter((p) => p.cars.some((c) => cars.has(c)));
  }
  if (query.q) {
    const terms = normalize(query.q).split(/\s+/).filter(Boolean);
    list = list.filter((p) => {
      const hay = normalize(`${p.name} ${p.brand} ${p.partNumber} ${categoryName(p.category)}`);
      return terms.every((t) => hay.includes(t));
    });
  }

  // برندهای موجود قبل از اعمال فیلتر برند (برای نمایش در فیلترها)
  const brandFacet = [...new Set(list.map((p) => p.brand).filter(Boolean))].sort();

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
  cacheTag(PRODUCTS_TAG);
  const PRODUCTS = await loadProducts();
  // فارسی‌نامک‌ها ممکن است کدگذاری‌شده (%D9…) برسند
  let s = slug;
  try {
    s = decodeURIComponent(slug);
  } catch {}
  return PRODUCTS.find((p) => p.slug === s || p.slug === slug);
}

export async function getAllProductSlugs() {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const PRODUCTS = await loadProducts();
  return PRODUCTS.map((p) => ({ slug: p.slug, updated: p.createdAt }));
}

export async function getRelated(product: Product, limit = 8): Promise<ProductSummary[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const PRODUCTS = await loadProducts();
  const same = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category);
  const compatible = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category !== product.category && p.cars.some((c) => product.cars.includes(c)),
  );
  return [...same, ...compatible].slice(0, limit).map(toSummary);
}

export async function getCollection(kind: "bestseller" | "new" | "discount", limit = 10) {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const PRODUCTS = await loadProducts();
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

/** منوی اصلی: برای هر خودروساز، خودروها (با تعداد قطعه) و پرفروش‌ترین قطعات */
export async function getMakerMenu(perMaker = 6) {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const PRODUCTS = await loadProducts();
  return MAKERS.map((m) => {
    const cars = carsOfMaker(m.slug);
    const slugs = new Set(cars.map((c) => c.slug));
    const list = PRODUCTS.filter((p) => p.cars.some((c) => slugs.has(c)));
    return {
      slug: m.slug,
      name: m.name,
      latin: m.latin,
      total: list.length,
      cars: cars.map((c) => ({ slug: c.slug, name: c.name, count: PRODUCTS.filter((p) => p.cars.includes(c.slug)).length })),
      products: list
        .sort((a, b) => b.reviews * b.rating - a.reviews * a.rating)
        .slice(0, perMaker)
        .map(toSummary),
    };
  });
}
export type MakerMenuData = Awaited<ReturnType<typeof getMakerMenu>>;

/** محصولات هیرو: برای هر خودرو و هر دسته، پرفروش‌ترین قطعات سازگار با همان خودرو */
export async function getHeroProducts(slugs: CategorySlug[], cars: string[], perCategory = 6) {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const PRODUCTS = await loadProducts();
  const out: Record<string, Record<string, ProductSummary[]>> = {};
  for (const car of cars) {
    out[car] = {};
    for (const slug of slugs) {
      out[car][slug] = PRODUCTS.filter((p) => p.category === slug && p.cars.includes(car))
        .sort((a, b) => b.reviews - a.reviews)
        .slice(0, perCategory)
        .map(toSummary);
    }
  }
  return out;
}

export async function getCategoryCounts() {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const PRODUCTS = await loadProducts();
  return Object.fromEntries(CATEGORIES.map((c) => [c.slug, PRODUCTS.filter((p) => p.category === c.slug).length]));
}

export async function getBrands() {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  const PRODUCTS = await loadProducts();
  return [...new Set(PRODUCTS.map((p) => p.brand))].sort();
}

function categoryName(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? "";
}


