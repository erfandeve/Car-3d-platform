import { z } from "zod";
import { toEnDigits } from "./utils";
import { PROVINCES } from "./data/catalog-meta";
import { SHIPPING_METHODS } from "./pricing";

/** اسکیماهای مشترک کلاینت و سرور — سرور همیشه دوباره اعتبارسنجی می‌کند. */

const digits = (s: unknown) => (typeof s === "string" ? toEnDigits(s).replace(/[\s-]/g, "") : s);

export const phoneSchema = z.preprocess(
  digits,
  z.string().regex(/^09\d{9}$/, "شماره موبایل را به‌صورت ۰۹xxxxxxxxx وارد کنید."),
);

export const passwordSchema = z
  .string()
  .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد.")
  .max(72, "رمز عبور طولانی است.")
  .regex(/[A-Za-z]/, "رمز عبور باید حداقل یک حرف انگلیسی داشته باشد.")
  .regex(/\d/, "رمز عبور باید حداقل یک عدد داشته باشد.");

const personName = z
  .string()
  .trim()
  .min(2, "نام را کامل وارد کنید.")
  .max(60, "نام طولانی است.")
  .regex(/^[\p{L}\s‌'-]+$/u, "نام فقط می‌تواند شامل حروف باشد.");

export const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, "رمز عبور را وارد کنید.").max(72),
  remember: z.boolean().optional(),
});
export type LoginInput = z.input<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: personName,
    phone: phoneSchema,
    password: passwordSchema,
    confirm: z.string(),
    terms: z.literal(true, { error: "پذیرش قوانین الزامی است." }),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "تکرار رمز عبور یکسان نیست." });
export type RegisterInput = z.input<typeof registerSchema>;

export const otpRequestSchema = z.object({ phone: phoneSchema });
export const otpVerifySchema = z.object({
  phone: phoneSchema,
  code: z.preprocess(digits, z.string().regex(/^\d{5}$/, "کد ۵ رقمی را وارد کنید.")),
});

export const addressSchema = z.object({
  receiver: personName,
  phone: phoneSchema,
  province: z.enum(PROVINCES as [string, ...string[]], { error: "استان را انتخاب کنید." }),
  city: z.string().trim().min(2, "شهر را وارد کنید.").max(40),
  address: z.string().trim().min(10, "نشانی را کامل‌تر وارد کنید.").max(250, "نشانی طولانی است."),
  postalCode: z.preprocess(digits, z.string().regex(/^\d{10}$/, "کد پستی ۱۰ رقمی است.")),
});
export type AddressInput = z.input<typeof addressSchema>;

export const checkoutSchema = z.object({
  items: z
    .array(z.object({ id: z.string().regex(/^p\d{3}$/), qty: z.number().int().min(1).max(20) }))
    .min(1, "سبد خرید خالی است.")
    .max(50),
  address: addressSchema,
  shipping: z.enum(Object.keys(SHIPPING_METHODS) as [keyof typeof SHIPPING_METHODS, ...(keyof typeof SHIPPING_METHODS)[]]),
  payment: z.enum(["online", "cod"]),
  coupon: z.string().trim().max(20).regex(/^[A-Za-z0-9]*$/).optional(),
  note: z.string().trim().max(300).optional(),
});
export type CheckoutInput = z.input<typeof checkoutSchema>;

export const contactSchema = z.object({
  name: personName,
  phone: phoneSchema,
  subject: z.enum(["inquiry", "order", "warranty", "other"]),
  message: z.string().trim().min(10, "پیام کوتاه است.").max(1000, "پیام طولانی است."),
  website: z.string().max(0).optional(), // honeypot
});
export type ContactInput = z.input<typeof contactSchema>;

/** فقط مسیرهای داخلی؛ جلوگیری از Open Redirect */
export function safeNext(next: string | null | undefined, fallback = "/account") {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
