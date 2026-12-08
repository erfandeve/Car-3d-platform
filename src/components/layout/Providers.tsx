"use client";

import { useEffect } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { useCart } from "@/store/cart";
import { useAuth, useGarage, useToast, useWishlist } from "@/store/misc";
import { cn } from "@/lib/utils";
import { CartDrawer } from "./CartDrawer";

/** بازیابی وضعیت ذخیره‌شده پس از hydrate (جلوگیری از mismatch) + اجزای سراسری */
export function Providers() {
  const refresh = useAuth((s) => s.refresh);
  useEffect(() => {
    useCart.persist.rehydrate();
    useWishlist.persist.rehydrate();
    useGarage.persist.rehydrate();
    refresh();
  }, [refresh]);

  return (
    <>
      <CartDrawer />
      <Toaster />
    </>
  );
}

function Toaster() {
  const toasts = useToast((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "flex animate-fade-up items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl",
            t.tone === "ok" ? "bg-ink-900" : "bg-danger",
          )}
        >
          {t.tone === "ok" ? <CheckCircle2 className="size-4.5 text-emerald-400" aria-hidden /> : <XCircle className="size-4.5" aria-hidden />}
          {t.text}
        </div>
      ))}
    </div>
  );
}
