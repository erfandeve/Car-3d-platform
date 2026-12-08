/** منطق قیمت‌گذاری مشترک کلاینت و سرور. مبلغ نهایی همیشه روی سرور دوباره محاسبه می‌شود. */

export const SHIPPING_METHODS = {
  post: { label: "پست پیشتاز", eta: "۳ تا ۵ روز کاری", cost: 85000 },
  tipax: { label: "تیپاکس", eta: "۲ تا ۳ روز کاری", cost: 120000 },
  courier: { label: "پیک موتوری (فقط تهران)", eta: "همان روز", cost: 95000 },
} as const;
export type ShippingMethod = keyof typeof SHIPPING_METHODS;

export const FREE_SHIPPING_THRESHOLD = 5_000_000;

const COUPONS: Record<string, { percent: number; cap: number; min: number; label: string }> = {
  MORADI10: { percent: 10, cap: 500_000, min: 1_000_000, label: "۱۰٪ تخفیف تا سقف ۵۰۰ هزار تومان" },
  SERVICE15: { percent: 15, cap: 300_000, min: 800_000, label: "۱۵٪ تخفیف سرویس دوره‌ای" },
};

export function evaluateCoupon(code: string | undefined, subtotal: number) {
  if (!code) return { discount: 0 as number, error: undefined as string | undefined, label: undefined as string | undefined };
  const c = COUPONS[code.trim().toUpperCase()];
  if (!c) return { discount: 0, error: "کد تخفیف معتبر نیست.", label: undefined };
  if (subtotal < c.min) return { discount: 0, error: `حداقل مبلغ سفارش برای این کد ${new Intl.NumberFormat("fa-IR").format(c.min)} تومان است.`, label: undefined };
  return { discount: Math.min(Math.round((subtotal * c.percent) / 100), c.cap), error: undefined, label: c.label };
}

export function computeTotals(subtotal: number, shipping: ShippingMethod, couponCode?: string) {
  const coupon = evaluateCoupon(couponCode, subtotal);
  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_METHODS[shipping].cost;
  const total = Math.max(0, subtotal - coupon.discount) + shippingCost;
  return { subtotal, discount: coupon.discount, couponError: coupon.error, couponLabel: coupon.label, shippingCost, total };
}
