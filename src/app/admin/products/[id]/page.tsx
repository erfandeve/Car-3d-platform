import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/admin";
import { db } from "@/lib/server/db";
import { AdminPage } from "../../ui";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "ویرایش کالا" };

export default function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <AdminPage title="ویرایش کالا" actions={<Link href="/admin/products" className="text-sm font-bold text-brand-600">← همه‌ی کالاها</Link>}>
      <Editor params={params} />
    </AdminPage>
  );
}

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = await db.product.findUnique({ where: { id } });
  if (!p) notFound();
  return (
    <>
      <p className="mb-4 text-sm"><Link href={`/product/${p.slug}`} className="font-bold text-brand-600" target="_blank">مشاهده در فروشگاه ↗</Link></p>
      <ProductForm
        id={p.id}
        values={{
          ...p,
          compareAt: p.compareAt ?? "",
          specs: ((p.specs as [string, string][]) ?? []).map(([k, v]) => `${k}: ${v}`).join("\n"),
        }}
      />
    </>
  );
}
