import type { Metadata } from "next";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin";
import { faNum, toman } from "@/lib/utils";
import { AdminPage, Badge, dateFmt, Table } from "../ui";
import { setUserRole } from "../actions";

export const metadata: Metadata = { title: "کاربران" };

export default function UsersAdmin({ searchParams }: PageProps<"/admin/users">) {
  return (
    <AdminPage title="کاربران">
      <UserList searchParams={searchParams} />
    </AdminPage>
  );
}

async function UserList({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 40) : "";
  const list = await db.user.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { id: true, name: true, phone: true, role: true, createdAt: true, _count: { select: { orders: true } } },
  });
  const spent = await db.order.groupBy({
    by: ["userId"],
    where: { userId: { in: list.map((u) => u.id) }, status: { in: ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"] } },
    _sum: { total: true },
  });
  const spentOf = (id: string) => spent.find((s) => s.userId === id)?._sum.total ?? 0;

  return (
    <div className="space-y-4">
      <form action="/admin/users">
        <input name="q" defaultValue={q} placeholder="نام یا شماره موبایل" className="h-10 w-64 rounded-xl border border-ink-200 bg-white px-3 text-sm" />
      </form>
      <Table head={["نام", "موبایل", "سفارش‌ها", "مجموع خرید", "عضویت", "نقش"]}>
        {list.map((u) => (
          <tr key={u.id} className="hover:bg-ink-50">
            <td className="px-4 py-3 font-bold">{u.name}</td>
            <td className="ltr px-4 py-3 text-right">{u.phone}</td>
            <td className="px-4 py-3">{faNum(u._count.orders)}</td>
            <td className="px-4 py-3">{toman(spentOf(u.id))}</td>
            <td className="px-4 py-3 text-ink-500">{dateFmt.format(u.createdAt)}</td>
            <td className="px-4 py-3">
              {u.id === me.id ? (
                <Badge className="bg-ink-900 text-white">مدیر (شما)</Badge>
              ) : (
                <form action={setUserRole.bind(null, u.id, u.role === "ADMIN" ? "USER" : "ADMIN")} className="flex items-center gap-2">
                  <Badge className={u.role === "ADMIN" ? "bg-ink-900 text-white" : "bg-ink-100 text-ink-600"}>{u.role === "ADMIN" ? "مدیر" : "مشتری"}</Badge>
                  <button className="text-xs font-bold text-brand-600">{u.role === "ADMIN" ? "حذف دسترسی" : "ارتقا به مدیر"}</button>
                </form>
              )}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
