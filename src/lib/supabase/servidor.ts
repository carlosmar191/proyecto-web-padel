import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database, Tables } from "./tipos-bd";
import { SUPABASE_CLAVE_PUBLICA, SUPABASE_URL, supabaseConfigurado } from "./entorno";

/** Cliente con la sesión del usuario (cookies). Respeta RLS como ese usuario. */
export async function clienteServidor() {
  if (!supabaseConfigurado) throw new Error("SUPABASE_NO_CONFIGURADO");
  const almacen = await cookies();
  return createServerClient<Database>(SUPABASE_URL, SUPABASE_CLAVE_PUBLICA, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // En componentes de servidor no se pueden escribir cookies: el proxy refresca la sesión.
        }
      },
    },
  });
}

export type Perfil = Tables<"perfiles">;

/** Perfil del usuario autenticado (verificando el JWT), o null. */
export async function perfilActual(): Promise<Perfil | null> {
  if (!supabaseConfigurado) return null;
  const sb = await clienteServidor();
  const { data } = await sb.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return null;
  const { data: perfil } = await sb.from("perfiles").select("*").eq("id", id).single();
  return perfil ?? null;
}

/** Solo rutas internas: evita redirecciones abiertas a otros dominios. */
export function rutaSegura(destino: unknown, porDefecto = "/cuenta") {
  return typeof destino === "string" && destino.startsWith("/") && !destino.startsWith("//") && !destino.startsWith("/\\")
    ? destino
    : porDefecto;
}
