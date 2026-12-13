import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin";
import { CATEGORIES } from "@/lib/data/catalog-meta";
import { buttonClass } from "@/components/ui/Button";
import { ProductThumb } from "@/components/product/ProductThumb";
import type { PartArt as Art } from "@/lib/data/types";
import { cn, faNum, toman } from "@/lib/utils";
import { AdminPage, Badge, Card, Table } from "../ui";
import { toggleProduct } from "../actions";

export const metadata: Metadata = { title: "کالاها" };

export default function ProductsAdmin({ searchParams }: PageProps<"/admin/products">) {
  return (
    <AdminPage title="کالاها" actions={<Link href="/admin/products/new" className={buttonClass("primary", "sm")}><Plus className="size-4" aria-hidden /> کالای جدید</Link>}>
      <ProductList searchParams={searchParams} />
    </AdminPage>
  );
}

async function ProductList({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const cat = typeof sp.cat === "string" ? sp.cat : "";
  const low = sp.low === "1";
  const saved = typeof sp.saved === "string" ? sp.saved : "";
  const list = await db.product.findMany({
    where: {
      ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { partNumber: { contains: q, mode: "insensitive" as const } }, { brand: { contains: q, mode: "insensitive" as const } }] } : {}),
      ...(cat ? { category: cat } : {}),
      ...(low ? { stock: { lte: 5 } } : {}),
    },
    orderBy: low ? { stock: "asc" } : { id: "desc" },
  });
  const catName = (s: string) => CATEGORIES.find((c) => c.slug === s)?.name ?? s;

  return (
    <div className="space-y-4">
      {saved && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-bold text-success">کالا ذخیره شد و فروشگاه به‌روز شد.</p>}
      <form className="flex flex-wrap gap-2" action="/admin/products">
        <input name="q" defaultValue={q} placeholder="نام، برند یا شماره فنی" className="h-10 w-64 rounded-xl border border-ink-200 bg-white px-3 text-sm" />
        <select name="cat" defaultValue={cat} className="h-10 rounded-xl border border-ink-200 bg-white px-3 text-sm">
          <option value="">همه‌ی دسته‌ها</option>
          {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <label className="flex items-center gap-2 rounded-xl bg-white px-3 text-sm"><input type="checkbox" name="low" value="1" defaultChecked={low} /> فقط رو به اتمام</label>
        <button className={buttonClass("dark", "sm", "h-10")}>جست‌وجو</button>
        <span className="ms-auto self-center text-sm text-ink-500">{faNum(list.length)} کالا</span>
      </form>
      {list.length ? (
        <Table head={["کالا", "دسته", "قیمت", "موجودی", "وضعیت", ""]}>
          {list.map((p) => (
            <tr key={p.id} className={cn("hover:bg-ink-50", !p.active && "opacity-60")}>
              <td className="px-4 py-3">
                <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-ink-50 p-1.5"><ProductThumb image={p.images[0]} art={p.art as Art} name={p.name} /></span>
                  <span><span className="font-bold hover:text-brand-600">{p.name}</span><span className="ltr block text-xs text-ink-400">{p.brand} · {p.partNumber}</span></span>
                </Link>
              </td>
              <td className="px-4 py-3 text-ink-600">{catName(p.category)}</td>
              <td className="px-4 py-3 font-bold">{toman(p.price)}</td>
              <td className="px-4 py-3"><Badge className={p.stock === 0 ? "bg-red-50 text-danger" : p.stock <= 5 ? "bg-amber-50 text-amber-700" : "bg-ink-100 text-ink-700"}>{faNum(p.stock)}</Badge></td>
              <td className="px-4 py-3">
                <form action={toggleProduct.bind(null, p.id)}>
                  <button className={cn("rounded-full px-2.5 py-1 text-xs font-bold", p.active ? "bg-emerald-50 text-success" : "bg-ink-100 text-ink-500")} title="تغییر وضعیت نمایش">
                    {p.active ? "فعال" : "مخفی"}
                  </button>
                </form>
              </td>
              <td className="px-4 py-3 text-left"><Link href={`/admin/products/${p.id}`} className="text-xs font-bold text-brand-600">ویرایش</Link></td>
            </tr>
          ))}
        </Table>
      ) : (
        <Card><p className="text-sm text-ink-500">کالایی پیدا نشد.</p></Card>
      )}
    </div>
  );
}
