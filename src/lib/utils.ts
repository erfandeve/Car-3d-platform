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

export const SITE = {
  name: "لوازم یدکی مرادی",
  shortName: "مرادی",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  phone: "۰۲۱-۹۱۰۰۰۰۰۰",
  phoneRaw: "+982191000000",
  address: "تهران، خیابان امام خمینی، بازار لوازم یدکی چراغ برق، پلاک ۱۲",
  description:
    "فروشگاه اینترنتی لوازم یدکی مرادی؛ خرید آنلاین قطعات اصلی و استاندارد خودرو با ضمانت اصالت کالا، مشاوره‌ی فنی رایگان و ارسال سریع به سراسر ایران.",
};
