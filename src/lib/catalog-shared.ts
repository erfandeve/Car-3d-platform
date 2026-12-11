/** ثابت‌ها و تایپ‌های مشترک کاتالوگ (قابل استفاده در کلاینت) */
export const SORTS = {
  popular: "محبوب‌ترین",
  newest: "جدیدترین",
  "price-asc": "ارزان‌ترین",
  "price-desc": "گران‌ترین",
  discount: "بیشترین تخفیف",
} as const;
export type SortKey = keyof typeof SORTS;

export type ProductQuery = {
  q?: string;
  category?: string;
  brands?: string[];
  car?: string;
  /** خودروساز: قطعات سازگار با هر یک از خودروهای آن */
  maker?: string;
  min?: number;
  max?: number;
  inStock?: boolean;
  sort?: SortKey;
  page?: number;
  perPage?: number;
};

