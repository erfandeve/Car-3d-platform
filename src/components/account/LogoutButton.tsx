"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { postJson } from "@/lib/client/api";
import { useAuth } from "@/store/misc";

export function LogoutButton() {
  const router = useRouter();
  const setUser = useAuth((s) => s.setUser);
  return (
    <button
      type="button"
      onClick={async () => {
        await postJson("/api/auth/logout", {});
        setUser(null);
        router.replace("/");
        router.refresh();
      }}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-danger hover:bg-red-50"
    >
      <LogOut className="size-4.5" aria-hidden /> خروج از حساب
    </button>
  );
}
