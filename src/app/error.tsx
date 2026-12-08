"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // TODO: گزارش به سرویس مانیتورینگ (Sentry و …)
    console.error(error);
  }, [error]);
  return (
    <Container className="flex flex-col items-center py-24 text-center">
      <h1 className="text-2xl font-black">مشکلی پیش آمد</h1>
      <p className="mt-2 text-sm text-ink-500">لطفاً دوباره تلاش کنید. اگر مشکل ادامه داشت با پشتیبانی تماس بگیرید.</p>
      {error.digest && <p className="ltr mt-2 font-mono text-xs text-ink-400">ref: {error.digest}</p>}
      <Button className="mt-6" onClick={reset}>تلاش دوباره</Button>
    </Container>
  );
}
