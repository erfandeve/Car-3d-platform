/** Anzeige-Labels für Bestellstatus (Kunde und Admin). */
export const ORDER_STATUS = {
  AWAITING_PAYMENT: { label: "در انتظار پرداخت", cls: "bg-amber-50 text-amber-700" },
  PAID: { label: "پرداخت‌شده", cls: "bg-emerald-50 text-success" },
  PROCESSING: { label: "در حال پردازش", cls: "bg-sky-50 text-sky-700" },
  SHIPPED: { label: "ارسال‌شده", cls: "bg-indigo-50 text-indigo-700" },
  DELIVERED: { label: "تحویل‌شده", cls: "bg-emerald-100 text-emerald-800" },
  CANCELLED: { label: "لغوشده", cls: "bg-red-50 text-danger" },
} as const;
export type OrderStatusKey = keyof typeof ORDER_STATUS;
