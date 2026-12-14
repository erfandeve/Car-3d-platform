export type PartArt =
  | "battery"
  | "filter"
  | "air-filter"
  | "spark-plug"
  | "belt"
  | "radiator"
  | "coolant"
  | "oil"
  | "tire"
  | "rim"
  | "brake-pad"
  | "brake-disc"
  | "shock"
  | "arm"
  | "headlight"
  | "bulb"
  | "muffler"
  | "wiper"
  | "pump";

export type CategorySlug =
  | "engine"
  | "filters"
  | "battery"
  | "cooling"
  | "oil"
  | "tires"
  | "brakes"
  | "suspension"
  | "lighting"
  | "exhaust"
  | "wipers"
  | "other";

export type Category = {
  slug: CategorySlug;
  name: string;
  short: string;
  description: string;
  art: PartArt;
};

export type Car = { slug: string; name: string; maker: string };

export type ProductTag = "bestseller" | "new" | "original";

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategorySlug;
  price: number;
  compareAt?: number;
  stock: number;
  rating: number;
  reviews: number;
  partNumber: string;
  cars: string[];
  origin: string;
  warranty: string;
  art: PartArt;
  specs: [string, string][];
  description: string;
  tags: ProductTag[];
  /** IDs hochgeladener Fotos; leer = gezeichnetes Symbol (art) */
  images?: string[];
  createdAt: string;
};

/** نسخه‌ی سبک محصول برای کارت‌ها و سمت کلاینت */
export type ProductSummary = Pick<
  Product,
  "id" | "slug" | "name" | "brand" | "category" | "price" | "compareAt" | "stock" | "rating" | "reviews" | "art" | "tags"
> & { image?: string };

export function toSummary(p: Product): ProductSummary {
  const { id, slug, name, brand, category, price, compareAt, stock, rating, reviews, art, tags } = p;
  return { id, slug, name, brand, category, price, compareAt, stock, rating, reviews, art, tags, image: p.images?.[0] };
}
