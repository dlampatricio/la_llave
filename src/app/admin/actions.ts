"use server";

import { revalidatePath } from "next/cache";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { deleteImageFromStorage, uploadImageToStorage } from "@/lib/supabase/storage";
import { saveSettingsRaw } from "@/lib/db";
import { slugify } from "@/lib/slug";
import { toMiniUrl } from "@/lib/image-resize";

type Table = "categories" | "products" | "service_categories" | "services";

type ProductInput = {
  name: string;
  categoryId: string;
  price: number;
  sku?: string;
  description?: string;
  wasPrice?: number | null;
  stock?: number;
  images?: string[];
  featured?: boolean;
  onSale?: boolean;
  badge?: string;
  rating?: number | null;
  reviewsCount?: number;
  active?: boolean;
};

type ServiceInput = {
  name: string;
  categoryId: string;
  priceFrom?: number | null;
  description?: string;
  images?: string[];
  featured?: boolean;
  active?: boolean;
  badge?: string;
};

async function ensureUniqueSlug(
  table: Table,
  base: string,
  excludeId?: string,
): Promise<string> {
  const client = getAdminClient();
  if (!client) return base || "item";
  if (!base) return base;

  const { data } = await client.from(table).select("id, slug").like("slug", `${base}%`);
  const slugs = (data ?? []) as { id: string; slug: string }[];

  let candidate = base;
  let n = 2;
  while (slugs.some((s) => s.slug === candidate && s.id !== excludeId)) {
    candidate = `${base}-${n}`;
    n += 1;
  }
  return candidate;
}

/* ------------------------------------------------------------------ */
/* Imágenes (subida por archivo, optimizadas con Canvas en el cliente) */
/* ------------------------------------------------------------------ */

export async function uploadImageAction(
  formData: FormData,
): Promise<{ url?: string; error?: string }> {
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "No se recibió ninguna imagen." };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { error: "La imagen supera los 10 MB." };
  }
  if (!file.type.startsWith("image/")) {
    return { error: "El archivo no es una imagen." };
  }

  const buffer = await file.arrayBuffer();
  const result = await uploadImageToStorage(buffer, file.name, {
    contentType: file.type,
  });

  if (result.error) return { error: result.error };
  return { url: result.url ?? undefined };
}

export async function deleteImageAction(url: string): Promise<void> {
  await Promise.all([
    deleteImageFromStorage(url).catch(() => {}),
    deleteImageFromStorage(toMiniUrl(url)).catch(() => {}),
  ]);
}

/* ------------------------------------------------------------------ */
/* Productos                                                          */
/* ------------------------------------------------------------------ */

export async function createProduct(input: ProductInput) {
  const client = getAdminClient();
  if (!client) return;

  const baseSlug = slugify(input.name) || "producto";
  const slug = await ensureUniqueSlug("products", baseSlug);

  await client.from("products").insert({
    name: input.name,
    slug,
    sku: input.sku ?? null,
    category_id: input.categoryId,
    price: input.price,
    was_price: input.wasPrice ?? null,
    stock: input.stock ?? 0,
    images: input.images ?? [],
    featured: input.featured ?? false,
    on_sale: input.onSale ?? false,
    badge: input.badge ?? null,
    rating: input.rating ?? null,
    reviews_count: input.reviewsCount ?? 0,
    description: input.description ?? null,
    active: input.active ?? true,
  });

  revalidatePath("/", "layout");
  revalidatePath("/productos", "layout");
  revalidatePath("/admin/productos");
}

export async function updateProduct(id: string, input: ProductInput) {
  const client = getAdminClient();
  if (!client) return;

  const baseSlug = slugify(input.name) || "producto";
  const slug = await ensureUniqueSlug("products", baseSlug, id);

  await client
    .from("products")
    .update({
      name: input.name,
      slug,
      sku: input.sku ?? null,
      category_id: input.categoryId,
      price: input.price,
      was_price: input.wasPrice ?? null,
      stock: input.stock ?? 0,
      images: input.images ?? [],
      featured: input.featured ?? false,
      on_sale: input.onSale ?? false,
      badge: input.badge ?? null,
      rating: input.rating ?? null,
      reviews_count: input.reviewsCount ?? 0,
      description: input.description ?? null,
      active: input.active ?? true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  revalidatePath("/", "layout");
  revalidatePath("/productos", "layout");
  revalidatePath("/admin/productos");
}

export async function deleteProduct(id: string) {
  const client = getAdminClient();
  if (!client) return;

  const { data } = await client.from("products").select("images").eq("id", id).single();
  const product = data as { images?: string[] } | null;

  if (product?.images) {
    await Promise.all(product.images.map((url) => deleteImageFromStorage(url).catch(() => {})));
  }

  await client.from("products").delete().eq("id", id);

  revalidatePath("/", "layout");
  revalidatePath("/productos", "layout");
  revalidatePath("/admin/productos");
}

const PRODUCT_TOGGLE: Record<string, string> = {
  active: "active",
  featured: "featured",
  onSale: "on_sale",
};

export async function toggleProduct(id: string, field: "active" | "featured" | "onSale") {
  const client = getAdminClient();
  if (!client) return;

  const column = PRODUCT_TOGGLE[field];
  const { data } = await client.from("products").select(column).eq("id", id).single();
  const row = data as Record<string, boolean> | null;
  if (!row) return;

  await client
    .from("products")
    .update({ [column]: !row[column], updated_at: new Date().toISOString() })
    .eq("id", id);

  revalidatePath("/", "layout");
  revalidatePath("/productos", "layout");
  revalidatePath("/admin/productos");
}

/* ------------------------------------------------------------------ */
/* Categorías de productos                                            */
/* ------------------------------------------------------------------ */

export async function createCategory(input: { name: string; imageUrl?: string }) {
  const client = getAdminClient();
  if (!client) return;

  const baseSlug = slugify(input.name) || "categoria";
  const slug = await ensureUniqueSlug("categories", baseSlug);

  await client.from("categories").insert({
    name: input.name,
    slug,
    image_url: input.imageUrl ?? null,
    sort_order: 0,
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/categorias");
}

export async function updateCategory(
  id: string,
  input: { name: string; imageUrl?: string },
) {
  const client = getAdminClient();
  if (!client) return;

  const baseSlug = slugify(input.name) || "categoria";
  const slug = await ensureUniqueSlug("categories", baseSlug, id);

  await client
    .from("categories")
    .update({
      name: input.name,
      slug,
      image_url: input.imageUrl ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  revalidatePath("/", "layout");
  revalidatePath("/admin/categorias");
}

export async function deleteCategory(id: string) {
  const client = getAdminClient();
  if (!client) return;
  await client.from("categories").delete().eq("id", id);
  revalidatePath("/", "layout");
}

/* ------------------------------------------------------------------ */
/* Servicios                                                          */
/* ------------------------------------------------------------------ */

export async function createService(input: ServiceInput) {
  const client = getAdminClient();
  if (!client) return;

  const baseSlug = slugify(input.name) || "servicio";
  const slug = await ensureUniqueSlug("services", baseSlug);

  await client.from("services").insert({
    name: input.name,
    slug,
    category_id: input.categoryId,
    price_from: input.priceFrom ?? null,
    description: input.description ?? null,
    images: input.images ?? [],
    featured: input.featured ?? false,
    active: input.active ?? true,
    badge: input.badge ?? null,
  });

  revalidatePath("/", "layout");
  revalidatePath("/servicios", "layout");
  revalidatePath("/admin/servicios");
}

export async function updateService(id: string, input: ServiceInput) {
  const client = getAdminClient();
  if (!client) return;

  const baseSlug = slugify(input.name) || "servicio";
  const slug = await ensureUniqueSlug("services", baseSlug, id);

  await client
    .from("services")
    .update({
      name: input.name,
      slug,
      category_id: input.categoryId,
      price_from: input.priceFrom ?? null,
      description: input.description ?? null,
      images: input.images ?? [],
      featured: input.featured ?? false,
      active: input.active ?? true,
      badge: input.badge ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  revalidatePath("/", "layout");
  revalidatePath("/servicios", "layout");
  revalidatePath("/admin/servicios");
}

export async function deleteService(id: string) {
  const client = getAdminClient();
  if (!client) return;

  const { data } = await client.from("services").select("images").eq("id", id).single();
  const service = data as { images?: string[] } | null;

  if (service?.images) {
    await Promise.all(service.images.map((url) => deleteImageFromStorage(url).catch(() => {})));
  }

  await client.from("services").delete().eq("id", id);

  revalidatePath("/", "layout");
  revalidatePath("/servicios", "layout");
  revalidatePath("/admin/servicios");
}

const SERVICE_TOGGLE: Record<string, string> = {
  active: "active",
  featured: "featured",
};

export async function toggleService(id: string, field: "active" | "featured") {
  const client = getAdminClient();
  if (!client) return;

  const column = SERVICE_TOGGLE[field];
  const { data } = await client.from("services").select(column).eq("id", id).single();
  const row = data as Record<string, boolean> | null;
  if (!row) return;

  await client
    .from("services")
    .update({ [column]: !row[column], updated_at: new Date().toISOString() })
    .eq("id", id);

  revalidatePath("/", "layout");
  revalidatePath("/servicios", "layout");
  revalidatePath("/admin/servicios");
}

/* ------------------------------------------------------------------ */
/* Categorías de servicios                                            */
/* ------------------------------------------------------------------ */

export async function createServiceCategory(input: { name: string; imageUrl?: string }) {
  const client = getAdminClient();
  if (!client) return;

  const baseSlug = slugify(input.name) || "servicio";
  const slug = await ensureUniqueSlug("service_categories", baseSlug);

  await client.from("service_categories").insert({
    name: input.name,
    slug,
    image_url: input.imageUrl ?? null,
    sort_order: 0,
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/servicios-categorias");
}

export async function updateServiceCategory(
  id: string,
  input: { name: string; imageUrl?: string },
) {
  const client = getAdminClient();
  if (!client) return;

  const baseSlug = slugify(input.name) || "servicio";
  const slug = await ensureUniqueSlug("service_categories", baseSlug, id);

  await client
    .from("service_categories")
    .update({
      name: input.name,
      slug,
      image_url: input.imageUrl ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  revalidatePath("/", "layout");
  revalidatePath("/admin/servicios-categorias");
}

export async function deleteServiceCategory(id: string) {
  const client = getAdminClient();
  if (!client) return;
  await client.from("service_categories").delete().eq("id", id);
  revalidatePath("/", "layout");
}

/* ------------------------------------------------------------------ */
/* Configuración de la web                                            */
/* ------------------------------------------------------------------ */

export async function saveSiteSettings(values: Record<string, unknown>) {
  await saveSettingsRaw(values);
  revalidatePath("/", "layout");
  revalidatePath("/admin/configuracion");
}

/* ------------------------------------------------------------------ */
/* Sesión                                                             */
/* ------------------------------------------------------------------ */

export async function signOutAction() {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  revalidatePath("/admin", "layout");
}
