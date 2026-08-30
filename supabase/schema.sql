-- ============================================================
-- La Llave — Esquema del backend (Supabase PostgreSQL)
-- Ejecuta este archivo en el SQL Editor de tu proyecto Supabase.
-- ============================================================

-- Extensiones necesarias
create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ---------- Categorías de productos ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Productos ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text,
  category_id uuid not null references public.categories(id) on delete restrict,
  price numeric(12,2) not null default 0,
  was_price numeric(12,2),
  stock int not null default 0,
  images text[] not null default '{}',
  featured boolean not null default false,
  on_sale boolean not null default false,
  badge text,
  rating numeric(3,1),
  reviews_count int not null default 0,
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_active_idx on public.products(active);

-- ---------- Categorías de servicios ----------
create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Servicios ----------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category_id uuid not null references public.service_categories(id) on delete restrict,
  price_from numeric(12,2),
  description text,
  images text[] not null default '{}',
  featured boolean not null default false,
  active boolean not null default true,
  badge text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists services_category_idx on public.services(category_id);
create index if not exists services_active_idx on public.services(active);

-- ---------- Ajustes del sitio ----------
-- Una sola fila (id fijo = 1) que guarda todo el objeto SiteSettings como JSON.
create table if not exists public.settings (
  id int primary key,
  value jsonb not null
);

-- Inicializamos con la configuración por defecto (se sobrescribe desde el admin).
insert into public.settings (id, value)
values (1, '{
  "storeName": "La Llave",
  "heroBadge": "Ofertas de la Semana — Hasta 35% OFF",
  "heroTitleLine1": "Construido",
  "heroTitleHighlight": "para el",
  "heroTitleLine2": "Trabajo Serio",
  "heroSubtitle": "Herramientas, materiales y equipo de seguridad para tus proyectos.",
  "heroCtaPrimary": "Ver ofertas",
  "heroCtaSecondary": "Ver catálogo",
  "heroImage": "/hero-image.avif",
  "promoTitle": "Pedidos por mayoreo",
  "promoSubtitle": "Ahorra comprando en cantidad. Te ayudamos a armar tu pedido.",
  "promoCta": "Hacer pedido por WhatsApp",
  "footerDescription": "Tu ferretería de confianza en el Centro.",
  "whatsappNumber": "5363834798",
  "contactAddressLine1": "Av. del Herrerillo 1234, Col. Centro",
  "contactAddressLine2": "Ciudad, CP 44000",
  "contactEmail": "ventas@lallave.mx",
  "contactPhone": "+53 638 34798",
  "hoursWeekdays": "Lunes a Viernes · 7:30 am – 6:30 pm",
  "hoursSaturday": "Sábado · 8:00 am – 2:00 pm",
  "hoursSunday": "Domingo · Cerrado",
  "facebookUrl": "facebook",
  "instagramUrl": "ig"
}'::jsonb)
on conflict (id) do nothing;

-- ---------- Row Level Security ----------
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.settings enable row level security;

-- Lectura pública (tienda). Escritura solo con service-role (la service-role
-- elude RLS automáticamente), que es lo que usan las Server Actions.
create policy "cat rever pública"
  on public.categories for select using (true);
create policy "productos lectura pública"
  on public.products for select using (true);
create policy "cat de servicios lectura pública"
  on public.service_categories for select using (true);
create policy "servicios lectura pública"
  on public.services for select using (true);
create policy "settings lectura pública"
  on public.settings for select using (true);

-- ---------- Storage: bucket público para imágenes ----------
insert into storage.buckets (id, name, public)
values ('imagenes', 'imagenes', true)
on conflict (id) do nothing;

-- Las escrituras/borrados se hacen con la service-role (elude RLS).
-- No hay políticas de inserción para anon: el bucket queda solo lectura pública.
drop policy if exists "imagenes publico select" on storage.objects;
create policy "imagenes publico select"
  on storage.objects for select using (bucket_id = 'imagenes');
