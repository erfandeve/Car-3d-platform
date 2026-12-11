import type { Metadata } from "next";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin";
import { cn } from "@/lib/utils";
import { AdminPage, Badge, Card, dateFmt } from "../ui";
import { markMessageRead } from "../actions";

export const metadata: Metadata = { title: "پیام‌ها" };

const SUBJECT: Record<string, string> = { inquiry: "استعلام قطعه", order: "پیگیری سفارش", warranty: "گارانتی و مرجوعی", other: "سایر" };

export default function MessagesAdmin() {
  return (
    <AdminPage title="پیام‌های تماس با ما">
      <MessageList />
    </AdminPage>
  );
}

async function MessageList() {
  await requireAdmin();
  const list = await db.contactMessage.findMany({ orderBy: [{ read: "asc" }, { createdAt: "desc" }], take: 200 });
  if (!list.length) return <Card><p className="text-sm text-ink-500">پیامی دریافت نشده است.</p></Card>;
  return (
    <ul className="space-y-3">
      {list.map((m) => (
        <li key={m.id} className={cn("rounded-[var(--radius-card)] bg-white p-5", !m.read && "ring-2 ring-brand-200")}>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <b>{m.name}</b>
            <a href={`tel:${m.phone}`} className="ltr text-sm text-brand-600">{m.phone}</a>
            <Badge className="bg-ink-100 text-ink-600">{SUBJECT[m.subject] ?? m.subject}</Badge>
            <span className="ms-auto text-xs text-ink-500">{dateFmt.format(m.createdAt)}</span>
          </div>
          <p className="whitespace-pre-line text-sm leading-7 text-ink-700">{m.message}</p>
          {!m.read && (
            <form action={markMessageRead.bind(null, m.id)} className="mt-3">
              <button className="text-xs font-bold text-brand-600">علامت‌گذاری به‌عنوان خوانده‌شده</button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
