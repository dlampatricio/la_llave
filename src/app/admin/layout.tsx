import type { Metadata } from 'next';
import { AdminNav } from '@/components/admin/admin-nav';
import { AdminMobileHeader } from '@/components/admin/mobile-header';
import { ThemeToggle } from '@/components/theme-toggle';
import { LogoutButton } from '@/components/admin/logout-button';
import { signOutAction } from './actions';
import { ExternalLink } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  openGraph: {
    title: "La Llave Ferretería — Herramientas, Materiales y Ofertas",
    description: "Herramientas, materiales y ofertas. Haz tu pedido por WhatsApp.",
    url: "https://lallaveferreteria.vercel.app",
    siteName: "La Llave Ferretería",
    locale: "es_MX",
    type: "website",
    images: [
      {
        url: "/admin-og-image.png",
        width: 1536,
        height: 1024,
        alt: "La Llave Ferretería — Panel de administración",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "La Llave Ferretería — Herramientas, Materiales y Ofertas",
    description: "Herramientas, materiales y ofertas. Haz tu pedido por WhatsApp.",
    images: ["/admin-og-image.png"],
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminMobileHeader />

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
