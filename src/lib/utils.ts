import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

const nf = new Intl.NumberFormat("fa-IR");

/** عدد با ارقام فارسی و جداکننده‌ی هزارگان */
export function faNum(n: number | string) {
  return typeof n === "number" ? nf.format(n) : n.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
}

export function toman(n: number) {
  return `${nf.format(n)} تومان`;
}

/** تبدیل ارقام فارسی/عربی به انگلیسی (برای ورودی کاربر) */
export function toEnDigits(s: string) {
  return s
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function discountPercent(price: number, compareAt?: number) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

const PHONE = (process.env.NEXT_PUBLIC_PHONE ?? "").replace(/[^\d+]/g, "");

export const SITE = {
  name: "لوازم یدکی مرادی",
  shortName: "مرادی کار",
  /** نام‌های دیگر برند برای جست‌وجو */
  alternateNames: ["مرادی کار", "لوازم یدکی مرادی کار", "Moradi Auto Parts", "MoradiCar"],
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  city: "مشهد",
  region: "خراسان رضوی",
  /** تلفن و نشانی واقعی از تنظیمات سرور (.env)؛ خالی = نمایش داده نمی‌شود */
  phone: faNum(PHONE.replace(/^\+98/, "0")),
  phoneRaw: PHONE ? (PHONE.startsWith("+") ? PHONE : `+98${PHONE.replace(/^0/, "")}`) : "",
  address: process.env.NEXT_PUBLIC_ADDRESS ?? "",
  description:
    "لوازم یدکی مرادی (مرادی کار) در مشهد؛ خرید آنلاین لوازم یدکی ایران‌خودرو و سایپا با ضمانت اصالت کالا، قیمت مناسب، مشاوره‌ی فنی و ارسال سریع در مشهد و سراسر ایران.",
};
