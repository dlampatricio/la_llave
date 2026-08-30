export const SUPABASE_URL =
  (process.env.NEXT_PUBLIC_SUPABASE_URL as string | undefined) ?? "";
export const SUPABASE_ANON_KEY =
  (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string | undefined) ?? "";
export const SUPABASE_SERVICE_ROLE_KEY =
  (process.env.SUPABASE_SERVICE_ROLE_KEY as string | undefined) ?? "";

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}
