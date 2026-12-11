import { Suspense } from "react";
import { cn } from "@/lib/utils";

/** Gemeinsame Bausteine der Admin-Seiten. */
export const dateFmt = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" });

export function AdminPage({ title, actions, children }: { title: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">{title}</h1>
        {actions}
      </div>
      <Suspense fallback={<div className="h-72 animate-pulse rounded-[var(--radius-card)] bg-white" />}>{children}</Suspense>
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn("rounded-[var(--radius-card)] bg-white p-5", className)}>{children}</section>;
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] bg-white">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="border-b border-ink-100 text-right text-xs text-ink-500">
          <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-ink-100">{children}</tbody>
      </table>
    </div>
  );
}

export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold", className)}>{children}</span>;
}
