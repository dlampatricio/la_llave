import { fetchSettingsRaw, saveSettingsRaw } from "@/lib/db";

export type SiteSettings = {
  storeName: string;
  heroBadge: string;
  heroTitleLine1: string;
  heroTitleHighlight: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  heroImage: string;
  promoTitle: string;
  promoSubtitle: string;
  promoCta: string;
  footerDescription: string;
  whatsappNumber: string;
  contactAddressLine1: string;
  contactAddressLine2: string;
  contactEmail: string;
  contactPhone: string;
  hoursWeekdays: string;
  hoursSaturday: string;
  hoursSunday: string;
  facebookUrl: string;
  instagramUrl: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  storeName: 'La Llave',
  heroBadge: 'Ofertas de la Semana — Hasta 35% OFF',
  heroTitleLine1: 'Construido',
  heroTitleHighlight: 'para el',
  heroTitleLine2: 'Trabajo Serio',
  heroSubtitle:
    'Herramientas, materiales y equipo de seguridad para tus proyectos — todo en stock hoy, listo para llevarse.',
  heroCtaPrimary: 'Ver ofertas',
  heroCtaSecondary: 'Ver catálogo',
  heroImage: '/hero-image.avif',
  promoTitle: 'Pedidos por mayoreo',
  promoSubtitle:
    'Ahorra comprando en cantidad. Te ayudamos a armar tu pedido con los mejores precios y entrega a domicilio.',
  promoCta: 'Hacer pedido por WhatsApp',
  footerDescription:
    'Tu ferretería de confianza en el Centro: herramientas, plomería, electricidad y material de construcción con asesoría real. Arma tu pedido aquí y ciérralo por WhatsApp.',
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '',
  contactAddressLine1: 'Av. del Herrerillo 1234, Col. Centro',
  contactAddressLine2: 'Ciudad, CP 44000',
  contactEmail: 'ventas@lallave.mx',
  contactPhone: '+53 638 34798',
  hoursWeekdays: 'Lunes a Viernes · 7:30 am – 6:30 pm',
  hoursSaturday: 'Sábado · 8:00 am – 2:00 pm',
  hoursSunday: 'Domingo · Cerrado',
  facebookUrl: 'facebook',
  instagramUrl: 'ig',
};

/** Combina los ajustes persistentes sobre los valores por defecto. */
export async function getSettings(): Promise<SiteSettings> {
  const stored = await fetchSettingsRaw();

  const merged = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(merged) as (keyof SiteSettings)[]) {
    const value = stored?.[key];
    if (typeof value === "string") {
      (merged as Record<string, string>)[key] = value;
    }
  }
  return merged;
}

export async function saveSettings(values: Partial<SiteSettings>): Promise<boolean> {
  const current = await getSettings();
  const next: Record<string, unknown> = { ...current, ...values };
  return saveSettingsRaw(next);
}
