import { createClient } from "@/lib/supabase/server";
import { getAdminClient } from "@/lib/supabase/admin";
import type { MockCategory, MockProduct } from "@/data/catalog";
import type { MockService, MockServiceCategory } from "@/data/services";

/**
 * Capa de acceso a datos. Consulta Supabase y devuelve las entidades con la
 * misma forma que usan las librerías/componentes (tipos mock de catalog/services).
 * Si Supabase no está configurado o falla la consulta, devuelve vacío/null para
 * que el sitio arranque sin datos sin romper el render.
 */

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
};

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  category: { id: string; name: string; slug: string };
  price: number;
  was_price: number | null;
  stock: number;
  images: string[];
  featured: boolean;
  on_sale: boolean;
  badge: string | null;
  rating: number | null;
  reviews_count: number;
  description: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
};

type ServiceRow = {
  id: string;
  name: string;
  slug: string;
  category: { id: string; name: string; slug: string };
  price_from: number | null;
  description: string | null;
  images: string[];
  featured: boolean;
  active: boolean;
  badge: string | null;
  created_at: string;
  updated_at: string;
};

function mapCategory(row: CategoryRow): MockCategory {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    imageUrl: row.image_url,
    sortOrder: row.sort_order,
  };
}

function mapProduct(row: ProductRow): MockProduct {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    price: Number(row.price),
    wasPrice: row.was_price != null ? Number(row.was_price) : null,
    stock: row.stock,
    images: row.images ?? [],
    featured: row.featured,
    onSale: row.on_sale,
    badge: row.badge,
    rating: row.rating != null ? Number(row.rating) : null,
    reviewsCount: row.reviews_count,
    active: row.active,
    description: row.description,
    category: row.category,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapService(row: ServiceRow): MockService {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    priceFrom: row.price_from != null ? Number(row.price_from) : null,
    description: row.description,
    images: row.images ?? [],
    featured: row.featured,
    active: row.active,
    badge: row.badge,
    category: row.category,
    sortOrder: 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function fetchCategories(): Promise<MockCategory[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, image_url, sort_order")
    .order("sort_order", { ascending: true });

  if (error || !data) return [];
  return (data as unknown as CategoryRow[]).map(mapCategory);
}

export async function fetchProducts(): Promise<MockProduct[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, sku, category:categories(id, name, slug), price, was_price, stock, images, featured, on_sale, badge, rating, reviews_count, description, active, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return (data as unknown as ProductRow[]).map(mapProduct);
}

export async function fetchServiceCategories(): Promise<MockServiceCategory[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("service_categories")
    .select("id, name, slug, image_url, sort_order")
    .order("sort_order", { ascending: true });

  if (error || !data) return [];
  return (data as unknown as CategoryRow[]).map(mapCategory);
}

export async function fetchServices(): Promise<MockService[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("services")
    .select("id, name, slug, category:service_categories(id, name, slug), price_from, description, images, featured, active, badge, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return (data as unknown as ServiceRow[]).map(mapService);
}

/** Devuelve los counts de productos por categoría (solo las activas cuentan). */
export async function fetchCategoryCounts(): Promise<
  Record<string, { products: number }>
> {
  const supabase = await createClient();
  if (!supabase) return {};

  const { data, error } = await supabase
    .from("products")
    .select("active, category_id");

  if (error || !data) return {};

  const counts: Record<string, { products: number }> = {};
  for (const row of data as unknown as { active: boolean; category_id: string }[]) {
    if (!row.active) continue;
    counts[row.category_id] = {
      products: (counts[row.category_id]?.products ?? 0) + 1,
    };
  }
  return counts;
}

/** Devuelve los counts de servicios por categoría (solo los activos cuentan). */
export async function fetchServiceCounts(): Promise<
  Record<string, { services: number }>
> {
  const supabase = await createClient();
  if (!supabase) return {};

  const { data, error } = await supabase
    .from("services")
    .select("active, category_id");

  if (error || !data) return {};

  const counts: Record<string, { services: number }> = {};
  for (const row of data as unknown as { active: boolean; category_id: string }[]) {
    if (!row.active) continue;
    counts[row.category_id] = {
      services: (counts[row.category_id]?.services ?? 0) + 1,
    };
  }
  return counts;
}

/** Ajustes del sitio almacenados como JSON en la fila id=1. */
export async function fetchSettingsRaw(): Promise<Record<string, unknown> | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("settings")
    .select("value")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) return null;
  return (data as unknown as { value: Record<string, unknown> }).value ?? null;
}

/** Persiste los ajustes del sitio (service-role). Devuelve true si tuvo éxito. */
export async function saveSettingsRaw(
  value: Record<string, unknown>,
): Promise<boolean> {
  const client = getAdminClient();
  if (!client) return false;

  const { error } = await client
    .from("settings")
    .upsert({ id: 1, value }, { onConflict: "id" });

  return !error;
}

/** Aplica y revierte un upsert de ajustes con la service-role. */
export async function saveSettingsJson(value: Record<string, unknown>): Promise<boolean> {
  return saveSettingsRaw(value);
}
