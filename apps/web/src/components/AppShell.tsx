"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { CreditCard, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { roleLabels } from "@/constants/config";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, hydrated, hydrate, logout } = useAuthStore();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  function signOut() {
    logout();
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-brand text-white">
              <CreditCard size={18} />
            </span>
            LoanOS
          </Link>
          {hydrated && user ? (
            <div className="flex items-center gap-2">
              <Link
                className="hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-100 sm:flex"
                href={user.role === "borrower" ? "/apply" : "/dashboard"}
              >
                {user.role === "borrower" ? <CreditCard size={16} /> : <LayoutDashboard size={16} />}
                {user.role === "borrower" ? "Application" : "Dashboard"}
              </Link>
              <div className="hidden items-center gap-2 rounded-md bg-slate-100 px-3 py-2 text-sm text-muted sm:flex">
                <ShieldCheck size={16} />
                {roleLabels[user.role]}
              </div>
              <button
                aria-label="Log out"
                onClick={signOut}
                className="grid h-10 w-10 place-items-center rounded-md text-muted hover:bg-slate-100 hover:text-ink"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : null}
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
