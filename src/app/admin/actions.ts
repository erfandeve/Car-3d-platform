"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin";
import { orders } from "@/lib/server/store";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { CARS, CATEGORIES } from "@/lib/data/catalog-meta";
import { toEnDigits } from "@/lib/utils";
import { PART_ARTS } from "./part-arts";
import { ORDER_STATUS } from "@/lib/order-status";
import { IMAGE_ID, MAX_IMAGES } from "@/lib/images";
import { deleteProductImage, saveProductImage, UploadError } from "@/lib/server/uploads";

export type FormState =
  | { ok?: boolean; error?: string; fields?: Record<string, string>; values?: Record<string, string | string[] | boolean> }
  | undefined;

const int = (min = 0) =>
  z.preprocess((v) => (typeof v === "string" ? Number(toEnDigits(v).replace(/[,\s٬]/g, "")) : v), z.number().int().min(min));

const productSchema = z.object({
  name: z.string().trim().min(2, "نام کالا را وارد کنید.").max(140),
  // اختیاری: خالی = از روی نام ساخته می‌شود (آدرس فارسی برای سئو بهتر است)
  slug: z.string().trim().toLowerCase().max(80).regex(/^$|^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u, "نامک فقط حروف، عدد و خط تیره."),
  brand: z.string().trim().max(60),
  category: z.preprocess((v) => v || "other", z.enum(CATEGORIES.map((c) => c.slug) as [string, ...string[]])),
  price: int(1000),
  compareAt: z.preprocess((v) => (v === "" || v == null ? undefined : v), int(0).optional()),
  stock: z.preprocess((v) => (v === "" || v == null ? "10" : v), int(0)),
  partNumber: z.string().trim().max(60),
  origin: z.string().trim().max(40),
  warranty: z.string().trim().max(60),
  art: z.preprocess((v) => v || undefined, z.enum(PART_ARTS).optional()),
  description: z.string().trim().max(3000),
  specs: z.string().max(3000).default(""),
  cars: z.array(z.enum(CARS.map((c) => c.slug) as [string, ...string[]])),
  tags: z.array(z.enum(["bestseller", "new", "original"])).default([]),
  active: z.boolean(),
});

/** «فیلتر روغن پژو ۲۰۶» → «فیلتر-روغن-پژو-206» */
function slugify(name: string) {
  return toEnDigits(name)
    .toLowerCase()
    .replace(/\u200c/g, "-")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/, "");
}

function parseProduct(fd: FormData) {
  const raw = Object.fromEntries(
    ["name", "slug", "brand", "category", "price", "compareAt", "stock", "partNumber", "origin", "warranty", "art", "description", "specs"].map((k) => [k, fd.get(k) ?? ""]),
  );
  const values = { ...(raw as Record<string, string>), cars: fd.getAll("cars") as string[], tags: fd.getAll("tags") as string[], active: fd.get("active") === "on" };
  return { values, result: productSchema.safeParse(values) };
}

const parseSpecs = (text: string) =>
  text
    .split("\n")
    .map((l) => l.split(/[:：]/))
    .filter((p) => p.length >= 2 && p[0].trim() && p.slice(1).join(":").trim())
    .slice(0, 30)
    .map((p) => [p[0].trim().slice(0, 60), p.slice(1).join(":").trim().slice(0, 120)] as [string, string]);

function firstError(e: z.ZodError) {
  const i = e.issues[0];
  return { error: i?.message ?? "اطلاعات نامعتبر است.", fields: Object.fromEntries(e.issues.map((x) => [String(x.path[0]), x.message])) };
}

export async function saveProduct(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const { values, result: parsed } = parseProduct(fd);
  if (!parsed.success) return { ...firstError(parsed.error), values };
  const d = parsed.data;
  if (d.compareAt != null && d.compareAt <= d.price) return { error: "قیمت قبل از تخفیف باید از قیمت فعلی بیشتر باشد.", fields: { compareAt: "نامعتبر" }, values };

  if (!d.slug) {
    // نامک خودکار از نام کالا؛ در صورت تکرار، شماره اضافه می‌شود
    const base = slugify(d.name) || "kala";
    d.slug = base;
    for (let n = 2; ; n++) {
      const taken = await db.product.findUnique({ where: { slug: d.slug }, select: { id: true } });
      if (!taken || taken.id === id) break;
      d.slug = `${base}-${n}`;
    }
  }
  const clash = await db.product.findUnique({ where: { slug: d.slug }, select: { id: true } });
  if (clash && clash.id !== id) return { error: "این نامک قبلاً برای کالای دیگری استفاده شده است.", fields: { slug: "تکراری" }, values };

  // تصاویر: فقط تصاویری که واقعاً متعلق به همین کالا هستند نگه داشته می‌شوند (به ترتیب فرم)
  const before = id ? ((await db.product.findUnique({ where: { id }, select: { images: true } }))?.images ?? []) : [];
  const keep = [...new Set(fd.getAll("keepImages").map(String))].filter((x) => IMAGE_ID.test(x) && before.includes(x));
  const files = fd.getAll("newImages").filter((f): f is File => f instanceof File && f.size > 0);
  if (keep.length + files.length > MAX_IMAGES) return { error: `حداکثر ${MAX_IMAGES} تصویر برای هر کالا مجاز است.`, values };
  const added: string[] = [];
  try {
    for (const f of files) added.push(await saveProductImage(f));
  } catch (e) {
    await Promise.all(added.map(deleteProductImage));
    if (e instanceof UploadError) return { error: e.message, values };
    throw e;
  }
  const images = [...keep, ...added];

  const art = d.art ?? CATEGORIES.find((c) => c.slug === d.category)?.art ?? "belt";
  const data = { ...d, art, compareAt: d.compareAt ?? null, specs: parseSpecs(d.specs), images };
  if (id) {
    await db.product.update({ where: { id }, data });
  } else {
    const last = await db.product.findFirst({ orderBy: { id: "desc" }, select: { id: true } });
    const next = (last ? Number(last.id.slice(1)) : 0) + 1;
    if (next > 999) {
      await Promise.all(added.map(deleteProductImage));
      return { error: "سقف تعداد کالاها پر شده است.", values };
    }
    id = `p${String(next).padStart(3, "0")}`;
    await db.product.create({ data: { ...data, id } });
  }
  await Promise.all(before.filter((x) => !images.includes(x)).map(deleteProductImage));
  updateTag(PRODUCTS_TAG);
  redirect(`/admin/products?saved=${id}`);
}

export async function toggleProduct(id: string) {
  await requireAdmin();
  const p = await db.product.findUnique({ where: { id }, select: { active: true } });
  if (!p) return;
  await db.product.update({ where: { id }, data: { active: !p.active } });
  updateTag(PRODUCTS_TAG);
  revalidatePath("/admin/products");
}

const statusSchema = z.enum(Object.keys(ORDER_STATUS) as [keyof typeof ORDER_STATUS, ...(keyof typeof ORDER_STATUS)[]]);

export async function setOrderStatus(id: string, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const s = statusSchema.safeParse(fd.get("status"));
  if (!s.success) return { error: "وضعیت نامعتبر است." };
  try {
    await orders.setStatus(id, s.data);
  } catch (e) {
    return { error: e instanceof Error && /reaktiviert/.test(e.message) ? "سفارش لغوشده را نمی‌توان دوباره فعال کرد." : "تغییر وضعیت ناموفق بود." };
  }
  if (s.data === "CANCELLED") updateTag(PRODUCTS_TAG); // موجودی برگشت خورد
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true };
}

export async function markMessageRead(id: number) {
  await requireAdmin();
  await db.contactMessage.update({ where: { id }, data: { read: true } });
  revalidatePath("/admin/messages");
}

export async function setUserRole(id: string, role: "USER" | "ADMIN") {
  const me = await requireAdmin();
  if (id === me.id) return; // خودتان را از مدیریت خارج نکنید
  await db.user.update({ where: { id }, data: { role } });
  revalidatePath("/admin/users");
}
