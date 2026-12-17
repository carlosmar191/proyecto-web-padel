import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./tipos-bd";
import { SUPABASE_URL } from "./entorno";

/**
 * Cliente con la clave secreta: salta la RLS. Solo para tareas internas del servidor
 * (registrar y enviar notificaciones). Nunca debe usarse con datos que decida el usuario
 * sin validarlos antes.
 */
export function clienteServicio() {
  const clave = process.env.SUPABASE_SECRET_KEY;
  if (!SUPABASE_URL || !clave) return null;
  return createClient<Database>(SUPABASE_URL, clave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
