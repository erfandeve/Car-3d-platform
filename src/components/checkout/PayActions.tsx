"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { postJson } from "@/lib/client/api";
import { Button } from "@/components/ui/Button";

export function PayActions({ orderId, live = false }: { orderId: string; live?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"success" | "cancel" | null>(null);
  const [error, setError] = useState<string>();

  const go = async (result: "success" | "cancel") => {
    setBusy(result);
    setError(undefined);
    const res = await postJson<{ redirect?: string }>(`/api/orders/${encodeURIComponent(orderId)}/pay`, { result });
    if (res.ok && res.data.redirect) {
      if (/^https?:\/\//.test(res.data.redirect)) window.location.assign(res.data.redirect);
      else router.replace(res.data.redirect);
    }
    else {
      setError(res.message ?? "خطا در پرداخت");
      setBusy(null);
    }
  };

  if (live) {
    return (
      <div className="space-y-3">
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-danger">{error}</p>}
        <Button size="lg" className="w-full" onClick={() => go("success")} disabled={!!busy}>
          {busy && <Loader2 className="size-5 animate-spin" aria-hidden />} انتقال به درگاه پرداخت زرین‌پال
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-danger">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <Button size="lg" onClick={() => go("success")} disabled={!!busy}>
          {busy === "success" && <Loader2 className="size-5 animate-spin" aria-hidden />} پرداخت موفق (آزمایشی)
        </Button>
        <Button size="lg" variant="outline" onClick={() => go("cancel")} disabled={!!busy}>
          {busy === "cancel" && <Loader2 className="size-5 animate-spin" aria-hidden />} انصراف
        </Button>
      </div>
    </div>
  );
}
