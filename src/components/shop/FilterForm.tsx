"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import { useRef } from "react";

/** فرم GET که با تغییر هر فیلتر خودکار ارسال می‌شود (بدون جاوااسکریپت هم با دکمه کار می‌کند) */
export function AutoSubmitForm({ action, className, children }: { action: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <Form
      ref={ref}
      action={action}
      className={className}
      onChange={(e) => {
        const t = e.target as unknown as HTMLInputElement;
        clearTimeout(timer.current);
        // برای فیلدهای متنی کمی صبر می‌کنیم
        timer.current = setTimeout(() => ref.current?.requestSubmit(), t.type === "text" || t.inputMode === "numeric" ? 700 : 0);
      }}
    >
      {children}
    </Form>
  );
}

export function SortSelect({
  current,
  options,
  hrefs,
}: {
  base: string;
  current: string;
  options: Record<string, string>;
  hrefs: Record<string, string>;
}) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm text-ink-500">
      مرتب‌سازی:
      <select
        value={current}
        onChange={(e) => router.push(hrefs[e.target.value], { scroll: false })}
        className="h-10 rounded-xl border border-ink-200 bg-white px-3 text-sm font-semibold text-ink-800 focus:border-brand-500 focus:outline-none"
      >
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>{v}</option>
        ))}
      </select>
    </label>
  );
}
