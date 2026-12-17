import "server-only";
import { instanteMadrid, sumarDias } from "@/lib/reservas/franjas";
import type { clienteServidor } from "@/lib/supabase/servidor";

type SB = Awaited<ReturnType<typeof clienteServidor>>;
export const ESTADOS_FILTRO = ["pendiente", "confirmada", "cancelada", "completada", "no_presentada"] as const;
export type Filtros = { desde?: string; hasta?: string; pista?: string; estado?: string; q?: string };

/** Consulta de reservas con filtros para el listado y la exportación. */
export function consultarReservas(sb: SB, f: Filtros, limite = 300) {
  let q = sb
    .from("reservas")
    .select("id, codigo, inicio, fin, estado, origen, precio_centimos, pagado, nombre_contacto, telefono_contacto, notas, creado_en, pista:pistas(id, nombre), perfil:perfiles!reservas_perfil_id_fkey(nombre, apellidos, email, telefono)")
    .order("inicio", { ascending: true })
    .limit(limite);
  if (f.desde && /^\d{4}-\d{2}-\d{2}$/.test(f.desde)) q = q.gte("inicio", instanteMadrid(f.desde).toISOString());
  if (f.hasta && /^\d{4}-\d{2}-\d{2}$/.test(f.hasta)) q = q.lt("inicio", instanteMadrid(sumarDias(f.hasta, 1)).toISOString());
  if (f.pista && /^[0-9a-f-]{36}$/.test(f.pista)) q = q.eq("pista_id", f.pista);
  if (f.estado && (ESTADOS_FILTRO as readonly string[]).includes(f.estado)) q = q.eq("estado", f.estado as (typeof ESTADOS_FILTRO)[number]);
  if (f.q) {
    const t = f.q.replace(/[%,()*]/g, " ").trim().slice(0, 60);
    if (/^LR-/i.test(t)) q = q.ilike("codigo", `${t.toUpperCase()}%`);
    else if (t) q = q.or(`nombre_contacto.ilike.%${t}%,telefono_contacto.ilike.%${t}%`);
  }
  return q;
}

export function leerFiltros(sp: Record<string, string | string[] | undefined>): Filtros {
  const v = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  return { desde: v("desde"), hasta: v("hasta"), pista: v("pista"), estado: v("estado"), q: v("q") };
}
