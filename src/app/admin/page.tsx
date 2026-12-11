import Link from "next/link";
import { AlertTriangle, Mail, ReceiptText, Wallet } from "lucide-react";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin";
import { ORDER_STATUS } from "@/lib/order-status";
import { faNum, toman } from "@/lib/utils";
import { AdminPage, Badge, Card, dateFmt, Table } from "./ui";

export default function AdminHome() {
  return (
    <AdminPage title="پیشخوان">
      <Dashboard />
    </AdminPage>
  );
}

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

async function Dashboard() {
  await requireAdmin();
  const since = daysAgo(30);
  const [revenue, open, lowStock, unread, recent] = await Promise.all([
    db.order.aggregate({ _sum: { total: true }, _count: true, where: { status: { in: ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"] }, createdAt: { gte: since } } }),
    db.order.count({ where: { status: { in: ["PAID", "PROCESSING"] } } }),
    db.product.findMany({ where: { active: true, stock: { lte: 5 } }, orderBy: { stock: "asc" }, take: 8, select: { id: true, name: true, stock: true } }),
    db.contactMessage.count({ where: { read: false } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { user: { select: { name: true } } } }),
  ]);

  const stats = [
    { icon: Wallet, label: "فروش ۳۰ روز اخیر", value: toman(revenue._sum.total ?? 0) },
    { icon: ReceiptText, label: "سفارش‌های در انتظار ارسال", value: faNum(open), href: "/admin/orders?status=PAID" },
    { icon: AlertTriangle, label: "کالاهای رو به اتمام", value: faNum(lowStock.length), href: "/admin/products?low=1" },
    { icon: Mail, label: "پیام‌های خوانده‌نشده", value: faNum(unread), href: "/admin/messages" },
  ];

  return (
    <div className="space-y-6">
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ icon: Icon, label, value, href }) => {
          const body = (
            <>
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="size-5" aria-hidden /></span>
              <div><p className="text-xs text-ink-500">{label}</p><p className="font-extrabold">{value}</p></div>
            </>
          );
          return (
            <li key={label}>
              {href ? (
                <Link href={href} className="flex items-center gap-3 rounded-[var(--radius-card)] bg-white p-5 transition hover:shadow-md">{body}</Link>
              ) : (
                <div className="flex items-center gap-3 rounded-[var(--radius-card)] bg-white p-5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <div>
        <h2 className="mb-3 font-extrabold">آخرین سفارش‌ها</h2>
        {recent.length ? (
          <Table head={["کد سفارش", "مشتری", "مبلغ", "وضعیت", "تاریخ"]}>
            {recent.map((o) => (
              <tr key={o.id} className="hover:bg-ink-50">
                <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="ltr inline-block font-mono font-bold text-brand-600">{o.id}</Link></td>
                <td className="px-4 py-3">{o.user.name}</td>
                <td className="px-4 py-3 font-bold">{toman(o.total)}</td>
                <td className="px-4 py-3"><Badge className={ORDER_STATUS[o.status].cls}>{ORDER_STATUS[o.status].label}</Badge></td>
                <td className="px-4 py-3 text-ink-500">{dateFmt.format(o.createdAt)}</td>
              </tr>
            ))}
          </Table>
        ) : (
          <Card><p className="text-sm text-ink-500">هنوز سفارشی ثبت نشده است.</p></Card>
        )}
      </div>

      {lowStock.length > 0 && (
        <Card>
          <h2 className="mb-3 font-extrabold">کالاهای رو به اتمام</h2>
          <ul className="divide-y divide-ink-100 text-sm">
            {lowStock.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2">
                <Link href={`/admin/products/${p.id}`} className="hover:text-brand-600">{p.name}</Link>
                <Badge className={p.stock === 0 ? "bg-red-50 text-danger" : "bg-amber-50 text-amber-700"}>{p.stock === 0 ? "ناموجود" : `${faNum(p.stock)} عدد`}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
