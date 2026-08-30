import { getAdminClient } from "@/lib/supabase/admin";
import { SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";

export const IMAGE_BUCKET = "imagenes";

/**
 * Convierte la ruta de un archivo en Storage en su URL pública sin firmar.
 * Las imágenes del catálogo se muestran en la tienda pública, por lo que
 * usamos URLs públicas del bucket (el bucket expone lectura pública).
 */
export function publicImageUrl(path: string): string {
  if (!isSupabaseConfigured()) return "";
  return `${SUPABASE_URL}/storage/v1/object/public/${IMAGE_BUCKET}/${path}`;
}

/** Extrae la ruta dentro del bucket a partir de una URL pública (o devuelve el string tal cual). */
export function pathFromPublicUrl(url: string): string {
  const prefix = `/storage/v1/object/public/${IMAGE_BUCKET}/`;
  const idx = url.indexOf(prefix);
  if (idx === -1) return url;
  return url.slice(idx + prefix.length);
}

/**
 * Sube un archivo al bucket. Se usa la service-role, por lo que solo puede
 * llamarse desde el servidor (Server Actions). Devuelve la URL pública.
 */
export async function uploadImageToStorage(
  blob: ArrayBuffer | Blob,
  fileName: string,
  options?: { contentType?: string; upsert?: boolean },
): Promise<{ url: string | null; error: string | null }> {
  const client = getAdminClient();
  if (!client) {
    return { url: null, error: "Supabase no está configurado" };
  }

  const safeName = fileName.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
  const path = `llave/${safeName}`;

  const { data, error } = await client.storage
    .from(IMAGE_BUCKET)
    .upload(path, blob, {
      contentType: options?.contentType ?? "image/webp",
      upsert: options?.upsert ?? false,
    });

  if (error) {
    return { url: null, error: error.message };
  }

  return { url: publicImageUrl(data.path), error: null };
}

/** Elimina un archivo del bucket a partir de su URL pública (o ruta). */
export async function deleteImageFromStorage(url: string): Promise<void> {
  const client = getAdminClient();
  if (!client) return;

  const path = pathFromPublicUrl(url);
  if (!path) return;

  await client.storage.from(IMAGE_BUCKET).remove([path]);
}
