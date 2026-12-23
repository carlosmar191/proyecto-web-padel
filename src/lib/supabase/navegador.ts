"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./tipos-bd";
import { SUPABASE_CLAVE_PUBLICA, SUPABASE_URL, supabaseConfigurado } from "./entorno";

let cliente: SupabaseClient<Database> | null = null;

/**
 * Cliente anónimo para el navegador: solo lee datos públicos (disponibilidad y precios)
 * directamente de Supabase, sin pasar por el servidor de la web. La RLS limita lo que ve.
 */
export function clienteNavegador() {
  if (!supabaseConfigurado) return null;
  cliente ??= createClient<Database>(SUPABASE_URL, SUPABASE_CLAVE_PUBLICA, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return cliente;
}
