"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ORDER_STATUS, type OrderStatusKey } from "@/lib/order-status";
import { setOrderStatus } from "../../actions";

export function StatusForm({ id, status }: { id: string; status: OrderStatusKey }) {
  const [state, action, pending] = useActionState(setOrderStatus.bind(null, id), undefined);
  return (
    <form action={action} className="space-y-3">
      <select key={status} name="status" defaultValue={status} className="h-11 w-full rounded-xl border border-ink-200 bg-white px-3 text-sm">
        {(Object.keys(ORDER_STATUS) as OrderStatusKey[]).map((s) => (
          <option key={s} value={s}>{ORDER_STATUS[s].label}</option>
        ))}
      </select>
      <p className="text-xs leading-6 text-ink-500">با لغو سفارش، موجودی کالاهای آن به انبار برمی‌گردد و دیگر قابل فعال‌سازی نیست.</p>
      {state?.error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-danger">{state.error}</p>}
      {state?.ok && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-success">وضعیت ذخیره شد.</p>}
      <Button type="submit" className="w-full" disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" aria-hidden />} ذخیره‌ی وضعیت</Button>
    </form>
  );
}
