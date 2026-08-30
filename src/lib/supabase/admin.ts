import { createClient } from "@supabase/supabase-js";
import {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  isSupabaseConfigured,
} from "./config";

/**
 * Cliente con la service-role key. Ninguna componente de cliente debe usar
 * este cliente; solo se usa en Server Actions / código de servidor que
 * escribe en la base de datos y en Storage (las tablas tienen RLS que solo
 * permite escritura con la service-role).
 */
export function getAdminClient() {
  if (!isSupabaseConfigured() || !SUPABASE_SERVICE_ROLE_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
