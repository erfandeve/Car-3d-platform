import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/admin";
import { AdminPage } from "../../ui";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "کالای جدید" };

export default function NewProduct() {
  return (
    <AdminPage title="کالای جدید" actions={<Link href="/admin/products" className="text-sm font-bold text-brand-600">← همه‌ی کالاها</Link>}>
      <Guarded />
    </AdminPage>
  );
}

async function Guarded() {
  await requireAdmin();
  return (
    <ProductForm
      id={null}
      values={{ name: "", slug: "", brand: "", category: "", price: "", compareAt: "", stock: "", partNumber: "", origin: "", warranty: "ضمانت اصالت", art: "filter", description: "", specs: "", cars: [], tags: [], active: true, images: [] }}
    />
  );
}
