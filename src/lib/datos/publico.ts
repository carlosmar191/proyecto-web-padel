import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { clientePublico } from "@/lib/supabase/publico";
import type { Tables } from "@/lib/supabase/tipos-bd";

export type Configuracion = Tables<"configuracion_club">;
export type Pista = Tables<"pistas"> & { fotos: Tables<"pistas_fotos">[] };
export type HorarioSemanal = Tables<"horarios_apertura">;
export type HorarioEspecial = Tables<"horarios_especiales">;
export type ReglaPrecio = Tables<"reglas_precios">;
export type Noticia = Tables<"noticias">;

/** Etiquetas de caché: la administración las invalida al editar. */
export const ETIQUETAS = {
  club: "club",
  pistas: "pistas",
  horarios: "horarios",
  precios: "precios",
  noticias: "noticias",
} as const;

/**
 * Datos de contacto del documento maestro. Solo se usan si la base de datos aún
 * no está conectada; el teléfono figura como no confirmado.
 */
const CONFIGURACION_SIN_BD: Configuracion = {
  id: 1,
  nombre: "CLUB PÁDEL LA RODA",
  eslogan: null,
  descripcion: null,
  direccion: "Polígono Industrial El Salvador, Av. Quinta, Parcela 43 s/n, 02630 La Roda, Albacete, España",
  telefono: "+34 650 44 44 49",
  telefono_confirmado: false,
  email: null,
  whatsapp: null,
  google_maps_url:
    "https://www.google.com/maps/search/?api=1&query=CLUB%20P%C3%81DEL%20LA%20RODA.%20POLIGONO%20EL%20SALVADOR%2C%20Av.%20Quinta%2C%20PARCELA%2043%20S%2FN%2C%2002630%20ALBACETE%2C%20Albacete",
  latitud: null,
  longitud: null,
  indicaciones: null,
  zona_horaria: "Europe/Madrid",
  reservas_habilitadas: false,
  duraciones_permitidas: [60, 90, 120],
  intervalo_inicio_minutos: 30,
  antelacion_minima_minutos: 0,
  antelacion_maxima_dias: 14,
  max_reservas_activas_cliente: 3,
  horas_minimas_cancelacion: null,
  confirmacion_automatica: true,
  minutos_expiracion_pendiente: 30,
  jugadores_por_reserva: 4,
  pedir_nombres_jugadores: false,
  texto_condiciones_reserva: null,
  modo_demo: false,
  creado_en: "",
  actualizado_en: "",
};

export async function obtenerConfiguracion(): Promise<Configuracion & { conectado: boolean }> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETAS.club);
  const sb = clientePublico();
  if (!sb) return { ...CONFIGURACION_SIN_BD, conectado: false };
  const { data, error } = await sb.from("configuracion_club").select("*").eq("id", 1).single();
  if (error || !data) {
    console.error("[configuracion]", error?.message);
    return { ...CONFIGURACION_SIN_BD, conectado: false };
  }
  return { ...data, conectado: true };
}

export async function obtenerPistas(): Promise<Pista[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETAS.pistas);
  const sb = clientePublico();
  if (!sb) return [];
  const { data, error } = await sb
    .from("pistas")
    .select("*, fotos:pistas_fotos(*)")
    .neq("estado", "inactiva")
    .order("orden")
    .order("numero");
  if (error) {
    console.error("[pistas]", error.message);
    return [];
  }
  return data.map((p) => ({ ...p, fotos: [...p.fotos].sort((a, b) => a.orden - b.orden) }));
}

export async function obtenerPista(slug: string): Promise<Pista | null> {
  const pistas = await obtenerPistas();
  return pistas.find((p) => p.slug === slug) ?? null;
}

export async function obtenerHorarios(): Promise<{ semanal: HorarioSemanal[]; especiales: HorarioEspecial[] }> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETAS.horarios);
  const sb = clientePublico();
  if (!sb) return { semanal: [], especiales: [] };
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  const [semanal, especiales] = await Promise.all([
    sb.from("horarios_apertura").select("*").order("dia_semana").order("hora_apertura"),
    sb.from("horarios_especiales").select("*").gte("fecha", hoy).order("fecha").limit(30),
  ]);
  return { semanal: semanal.data ?? [], especiales: especiales.data ?? [] };
}

export async function obtenerTarifas(): Promise<ReglaPrecio[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETAS.precios);
  const sb = clientePublico();
  if (!sb) return [];
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  const { data } = await sb
    .from("reglas_precios")
    .select("*")
    .eq("activa", true)
    .eq("visible_publico", true)
    .or(`vigente_hasta.is.null,vigente_hasta.gte.${hoy}`)
    .order("prioridad")
    .order("hora_desde");
  return data ?? [];
}

export async function obtenerNoticias(limite = 6): Promise<Noticia[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETAS.noticias);
  const sb = clientePublico();
  if (!sb) return [];
  const { data } = await sb
    .from("noticias")
    .select("*")
    .eq("estado", "publicada")
    .order("publicada_en", { ascending: false })
    .limit(limite);
  return data ?? [];
}

export async function obtenerNoticia(slug: string): Promise<Noticia | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETAS.noticias);
  const sb = clientePublico();
  if (!sb) return null;
  const { data } = await sb.from("noticias").select("*").eq("slug", slug).eq("estado", "publicada").maybeSingle();
  return data;
}

export function urlImagen(bucket: "pistas" | "noticias", ruta: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/${bucket}/${ruta}`;
}
