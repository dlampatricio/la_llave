import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/admin-shell';
import { signOutAction } from './actions';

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
    <AdminShell signOutAction={signOutAction}>{children}</AdminShell>
  );
}
