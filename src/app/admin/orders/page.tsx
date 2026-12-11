import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin";
import { ORDER_STATUS, type OrderStatusKey } from "@/lib/order-status";
import { cn, faNum, toman } from "@/lib/utils";
import { AdminPage, Badge, Card, dateFmt, Table } from "../ui";

export const metadata: Metadata = { title: "سفارش‌ها" };
const PER_PAGE = 30;

export default function OrdersAdmin({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <AdminPage title="سفارش‌ها">
      <OrderList searchParams={searchParams} />
    </AdminPage>
  );
}

async function OrderList({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" && sp.status in ORDER_STATUS ? (sp.status as OrderStatusKey) : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 40) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const where = {
    ...(status ? { status } : {}),
    ...(q ? { OR: [{ id: { contains: q.toUpperCase() } }, { user: { phone: { contains: q } } }, { user: { name: { contains: q } } }] } : {}),
  };
  const [list, total, counts] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE, include: { user: { select: { name: true, phone: true } }, _count: { select: { items: true } } } }),
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: OrderStatusKey) => counts.find((c) => c.status === s)?._count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const href = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const merged = { status, q: q || undefined, ...p };
    for (const [k, v] of Object.entries(merged)) if (v) u.set(k, v);
    return `/admin/orders${u.size ? `?${u}` : ""}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link href={href({ status: undefined, page: undefined })} className={cn("rounded-full px-3 py-1.5 text-xs font-bold", !status ? "bg-ink-900 text-white" : "bg-white text-ink-700")}>همه</Link>
        {(Object.keys(ORDER_STATUS) as OrderStatusKey[]).map((s) => (
          <Link key={s} href={href({ status: s, page: undefined })} className={cn("rounded-full px-3 py-1.5 text-xs font-bold", status === s ? "bg-ink-900 text-white" : "bg-white text-ink-700")}>
            {ORDER_STATUS[s].label} <span className="opacity-60">{faNum(countOf(s))}</span>
          </Link>
        ))}
        <form className="ms-auto" action="/admin/orders">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="کد سفارش، نام یا موبایل" className="h-9 w-56 rounded-xl border border-ink-200 bg-white px-3 text-sm" />
        </form>
      </div>
      {list.length ? (
        <Table head={["کد سفارش", "مشتری", "اقلام", "مبلغ", "پرداخت", "وضعیت", "تاریخ"]}>
          {list.map((o) => (
            <tr key={o.id} className="hover:bg-ink-50">
              <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="ltr inline-block font-mono font-bold text-brand-600">{o.id}</Link></td>
              <td className="px-4 py-3">{o.user.name}<span className="ltr block text-xs text-ink-400">{o.user.phone}</span></td>
              <td className="px-4 py-3">{faNum(o._count.items)}</td>
              <td className="px-4 py-3 font-bold">{toman(o.total)}</td>
              <td className="px-4 py-3 text-xs">{o.payment === "ONLINE" ? "آنلاین" : "در محل"}</td>
              <td className="px-4 py-3"><Badge className={ORDER_STATUS[o.status].cls}>{ORDER_STATUS[o.status].label}</Badge></td>
              <td className="px-4 py-3 text-ink-500">{dateFmt.format(o.createdAt)}</td>
            </tr>
          ))}
        </Table>
      ) : (
        <Card><p className="text-sm text-ink-500">سفارشی پیدا نشد.</p></Card>
      )}
      {pages > 1 && (
        <nav className="flex justify-center gap-1" aria-label="صفحه‌بندی">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={href({ page: String(p) })} className={cn("grid size-9 place-items-center rounded-lg text-sm font-bold", p === page ? "bg-ink-900 text-white" : "bg-white")}>{faNum(p)}</Link>
          ))}
        </nav>
      )}
    </div>
  );
}
