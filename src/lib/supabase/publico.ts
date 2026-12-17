import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./tipos-bd";
import { SUPABASE_CLAVE_PUBLICA, SUPABASE_URL, supabaseConfigurado } from "./entorno";

/**
 * Cliente anónimo sin cookies: solo lee datos públicos (RLS de rol anon).
 * Apto para funciones con "use cache".
 */
export function clientePublico() {
  if (!supabaseConfigurado) return null;
  return createClient<Database>(SUPABASE_URL, SUPABASE_CLAVE_PUBLICA, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
