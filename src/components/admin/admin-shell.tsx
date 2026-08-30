"use client";

import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminMobileHeader } from "@/components/admin/mobile-header";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogoutButton } from "@/components/admin/logout-button";

export function AdminShell({
  children,
  signOutAction,
}: {
  children: React.ReactNode;
  signOutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const isLogin = pathname === "/admin/login";

  if (isLogin) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminMobileHeader signOutAction={signOutAction} />

      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-card lg:flex">
        <div className="flex items-center gap-2.5 border-b px-4 py-5">
          <div>
            <div className="font-display text-xl font-extrabold uppercase leading-none tracking-tight">
              La Llave
            </div>
            <div className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Panel de administración
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <AdminNav />

          <div className="mt-5 space-y-1">
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Tema
            </p>
            <ThemeToggle withLabel />
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Links
            </p>
            <Link
              href="/"
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> Ver tienda
            </Link>
            <div className="pt-2">
              <LogoutButton signOutAction={signOutAction} />
            </div>
          </div>
        </div>
      </aside>

      <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
