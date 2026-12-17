"use server";

import { updateTag } from "next/cache";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clienteStaff } from "@/lib/admin/guardia";
import { ETIQUETAS } from "@/lib/datos/publico";
import type { EstadoAdmin } from "./acciones-reservas";

const hora = z.string().regex(/^\d{2}:\d{2}$/, "Hora no válida.");
const textoOpc = (max: number) => z.string().trim().max(max).transform((s) => s || null);
function errores(issues: z.core.$ZodIssue[]) {
  const e: Record<string, string> = {};
  for (const i of issues) e[String(i.path[0])] ??= i.message;
  return { errores: e, mensaje: "Revisa los campos marcados." };
}
const leer = (d: FormData, campos: string[]) => Object.fromEntries(campos.map((k) => [k, d.get(k) ?? ""]));
const slugDe = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------------- Pistas ----------------
export async function guardarPista(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const r = z.object({
    id: z.string(),
    nombre: z.string().trim().min(1, "Indica el nombre.").max(60),
    numero: z.string().trim().regex(/^\d{0,3}$/, "Número no válido."),
    descripcion: textoOpc(2000),
    caracteristicas: z.string().max(1000),
    cubierta: z.enum(["", "si", "no"]),
    estado: z.enum(["activa", "inactiva", "mantenimiento"]),
    motivo_estado: textoOpc(300),
    orden: z.coerce.number().int().min(0).max(999),
  }).safeParse(leer(datos, ["id", "nombre", "numero", "descripcion", "caracteristicas", "cubierta", "estado", "motivo_estado", "orden"]));
  if (!r.success) return errores(r.error.issues);
  const d = r.data;
  const fila = {
    nombre: d.nombre,
    slug: slugDe(d.nombre) || `pista-${d.numero || Date.now()}`,
    numero: d.numero ? Number(d.numero) : null,
    descripcion: d.descripcion,
    caracteristicas: d.caracteristicas.split("\n").map((c) => c.trim()).filter(Boolean).slice(0, 20),
    cubierta: d.cubierta === "" ? null : d.cubierta === "si",
    estado: d.estado,
    motivo_estado: d.motivo_estado,
    orden: d.orden,
  };
  const { sb } = await clienteStaff();
  const { error } = d.id ? await sb.from("pistas").update(fila).eq("id", d.id) : await sb.from("pistas").insert(fila);
  if (error) return { mensaje: error.code === "23505" ? "Ya existe una pista con ese nombre o número." : "No se ha podido guardar." };
  updateTag(ETIQUETAS.pistas);
  redirect("/admin/pistas?ok=1");
}

const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];
export async function subirFoto(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const pista = z.uuid().safeParse(datos.get("pista"));
  const archivo = datos.get("foto");
  if (!pista.success || !(archivo instanceof File) || !archivo.size) return { mensaje: "Elige una imagen." };
  if (!TIPOS_IMAGEN.includes(archivo.type)) return { mensaje: "Formato no admitido (JPG, PNG o WebP)." };
  if (archivo.size > 5 * 1024 * 1024) return { mensaje: "La imagen supera 5 MB." };
  const { sb } = await clienteStaff();
  const ext = archivo.type.split("/")[1].replace("jpeg", "jpg");
  const ruta = `${pista.data}/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from("pistas").upload(ruta, archivo, { contentType: archivo.type, upsert: false });
  if (error) return { mensaje: "No se ha podido subir la imagen." };
  const alt = String(datos.get("alt") ?? "").trim().slice(0, 200);
  const { count } = await sb.from("pistas_fotos").select("id", { count: "exact", head: true }).eq("pista_id", pista.data);
  await sb.from("pistas_fotos").insert({ pista_id: pista.data, ruta, texto_alternativo: alt, orden: count ?? 0 });
  updateTag(ETIQUETAS.pistas);
  return { ok: true, mensaje: "Foto añadida." };
}

export async function borrarFoto(datos: FormData) {
  const id = z.uuid().safeParse(datos.get("id"));
  if (!id.success) return;
  const { sb } = await clienteStaff();
  const { data } = await sb.from("pistas_fotos").delete().eq("id", id.data).select("ruta").single();
  if (data) await sb.storage.from("pistas").remove([data.ruta]);
  updateTag(ETIQUETAS.pistas);
}

// ---------------- Horarios ----------------
export async function anadirHorario(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const dias = datos.getAll("dia").map(Number).filter((n) => n >= 1 && n <= 7);
  const r = z.object({ apertura: hora, cierre: hora, pista: z.string() }).safeParse(leer(datos, ["apertura", "cierre", "pista"]));
  if (!r.success || !dias.length) return { mensaje: "Elige al menos un día y las horas." };
  if (r.data.cierre <= r.data.apertura) return { mensaje: "El cierre debe ser posterior a la apertura." };
  const { sb } = await clienteStaff();
  const { error } = await sb.from("horarios_apertura").insert(
    dias.map((d) => ({ dia_semana: d, hora_apertura: r.data.apertura, hora_cierre: r.data.cierre, pista_id: r.data.pista || null })),
  );
  if (error) return { mensaje: "No se ha podido guardar el horario." };
  updateTag(ETIQUETAS.horarios);
  return { ok: true, mensaje: "Horario añadido." };
}

export async function borrarHorario(datos: FormData) {
  const id = z.uuid().safeParse(datos.get("id"));
  if (!id.success) return;
  const { sb } = await clienteStaff();
  await sb.from(datos.get("tabla") === "especial" ? "horarios_especiales" : "horarios_apertura").delete().eq("id", id.data);
  updateTag(ETIQUETAS.horarios);
}

export async function anadirEspecial(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const r = z.object({
    fecha: z.iso.date({ error: "Fecha no válida." }),
    cerrado: z.string(),
    apertura: z.string(),
    cierre: z.string(),
    motivo: textoOpc(200),
    pista: z.string(),
  }).safeParse(leer(datos, ["fecha", "cerrado", "apertura", "cierre", "motivo", "pista"]));
  if (!r.success) return { mensaje: "Revisa la fecha." };
  const cerrado = r.data.cerrado === "on";
  if (!cerrado && !(hora.safeParse(r.data.apertura).success && hora.safeParse(r.data.cierre).success && r.data.cierre > r.data.apertura)) {
    return { mensaje: "Indica un horario válido o marca el día como cerrado." };
  }
  const { sb } = await clienteStaff();
  const { error } = await sb.from("horarios_especiales").insert({
    fecha: r.data.fecha,
    cerrado,
    hora_apertura: cerrado ? null : r.data.apertura,
    hora_cierre: cerrado ? null : r.data.cierre,
    motivo: r.data.motivo,
    pista_id: r.data.pista || null,
  });
  if (error) return { mensaje: "No se ha podido guardar." };
  updateTag(ETIQUETAS.horarios);
  return { ok: true, mensaje: "Día especial añadido." };
}

// ---------------- Tarifas (solo administrador) ----------------
export async function guardarTarifa(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const dias = datos.getAll("dia").map(Number).filter((n) => n >= 1 && n <= 7);
  const r = z.object({
    id: z.string(),
    nombre: z.string().trim().min(2, "Indica un nombre.").max(80),
    descripcion: textoOpc(300),
    pista: z.string(),
    desde: hora,
    hasta: hora,
    duracion: z.string().regex(/^\d{0,3}$/),
    precio: z.string().trim().regex(/^\d+([.,]\d{1,2})?$/, "Precio no válido."),
    prioridad: z.coerce.number().int().min(-100).max(100),
    vigente_desde: z.string(),
    vigente_hasta: z.string(),
  }).safeParse(leer(datos, ["id", "nombre", "descripcion", "pista", "desde", "hasta", "duracion", "precio", "prioridad", "vigente_desde", "vigente_hasta"]));
  if (!r.success) return errores(r.error.issues);
  if (!dias.length) return { errores: { dias: "Elige al menos un día." }, mensaje: "Revisa los campos marcados." };
  const d = r.data;
  const hastaHora = d.hasta === "00:00" ? "23:59:59" : d.hasta;
  if (hastaHora <= d.desde) return { errores: { hasta: "Debe ser posterior a «desde»." }, mensaje: "Revisa los campos marcados." };
  const fila = {
    nombre: d.nombre,
    descripcion: d.descripcion,
    pista_id: d.pista || null,
    dias_semana: [...new Set(dias)].sort(),
    hora_desde: d.desde,
    hora_hasta: hastaHora,
    duracion_minutos: d.duracion ? Number(d.duracion) : null,
    precio_centimos: Math.round(Number(d.precio.replace(",", ".")) * 100),
    prioridad: d.prioridad,
    vigente_desde: d.vigente_desde || null,
    vigente_hasta: d.vigente_hasta || null,
    activa: datos.get("activa") === "on",
    visible_publico: datos.get("visible") === "on",
  };
  const { sb } = await clienteStaff("administrador");
  const { error } = d.id ? await sb.from("reglas_precios").update(fila).eq("id", d.id) : await sb.from("reglas_precios").insert(fila);
  if (error) return { mensaje: "No se ha podido guardar la tarifa." };
  updateTag(ETIQUETAS.precios);
  redirect("/admin/tarifas?ok=1");
}

export async function borrarTarifa(datos: FormData) {
  const id = z.uuid().safeParse(datos.get("id"));
  if (!id.success) return;
  const { sb } = await clienteStaff("administrador");
  // Las reservas guardan el precio aplicado; al borrar la regla solo se pierde la referencia.
  await sb.from("reglas_precios").delete().eq("id", id.data);
  updateTag(ETIQUETAS.precios);
}

// ---------------- Configuración (solo administrador) ----------------
export async function guardarConfiguracion(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const duraciones = datos.getAll("duracion").map(Number).filter((n) => [30, 60, 90, 120, 150, 180].includes(n));
  const r = z.object({
    nombre: z.string().trim().min(2).max(120),
    eslogan: textoOpc(200),
    descripcion: textoOpc(2000),
    direccion: z.string().trim().min(5).max(300),
    telefono: z.string().trim().regex(/^(\+?[0-9 ]{9,20})?$/, "Teléfono no válido.").transform((s) => s || null),
    email: z.union([z.literal(""), z.email("Correo no válido.")]).transform((s) => s || null),
    whatsapp: z.string().trim().regex(/^(\+?[0-9 ]{9,20})?$/, "Número no válido.").transform((s) => s || null),
    google_maps_url: z.union([z.literal(""), z.url({ protocol: /^https$/, error: "Enlace no válido." })]).transform((s) => s || null),
    indicaciones: textoOpc(1000),
    intervalo_inicio_minutos: z.coerce.number().pipe(z.union([z.literal(15), z.literal(30), z.literal(60)])),
    antelacion_minima_minutos: z.coerce.number().int().min(0).max(10080),
    antelacion_maxima_dias: z.coerce.number().int().min(1).max(365),
    max_reservas_activas_cliente: z.coerce.number().int().min(1).max(50),
    horas_minimas_cancelacion: z.string().regex(/^\d{0,4}$/, "Número de horas no válido."),
    minutos_expiracion_pendiente: z.coerce.number().int().min(5).max(1440),
    jugadores_por_reserva: z.coerce.number().int().min(1).max(8),
    texto_condiciones_reserva: textoOpc(10000),
  }).safeParse(leer(datos, [
    "nombre", "eslogan", "descripcion", "direccion", "telefono", "email", "whatsapp", "google_maps_url", "indicaciones",
    "intervalo_inicio_minutos", "antelacion_minima_minutos", "antelacion_maxima_dias", "max_reservas_activas_cliente",
    "horas_minimas_cancelacion", "minutos_expiracion_pendiente", "jugadores_por_reserva", "texto_condiciones_reserva",
  ]));
  if (!r.success) return errores(r.error.issues);
  if (!duraciones.length) return { errores: { duracion: "Elige al menos una duración." }, mensaje: "Revisa los campos marcados." };
  const { horas_minimas_cancelacion, ...resto } = r.data;
  const { sb } = await clienteStaff("administrador");
  const { error } = await sb.from("configuracion_club").update({
    ...resto,
    horas_minimas_cancelacion: horas_minimas_cancelacion === "" ? null : Number(horas_minimas_cancelacion),
    duraciones_permitidas: [...new Set(duraciones)].sort((a, b) => a - b),
    telefono_confirmado: datos.get("telefono_confirmado") === "on",
    reservas_habilitadas: datos.get("reservas_habilitadas") === "on",
    confirmacion_automatica: datos.get("confirmacion_automatica") === "on",
    pedir_nombres_jugadores: datos.get("pedir_nombres_jugadores") === "on",
    modo_demo: datos.get("modo_demo") === "on",
  }).eq("id", 1);
  if (error) return { mensaje: "No se ha podido guardar la configuración." };
  updateTag(ETIQUETAS.club);
  revalidatePath("/", "layout");
  return { ok: true, mensaje: "Configuración guardada. La web pública ya muestra los cambios." };
}

// ---------------- Mensajes de contacto ----------------
export async function marcarMensaje(datos: FormData) {
  const id = z.uuid().safeParse(datos.get("id"));
  if (!id.success) return;
  const { sb } = await clienteStaff();
  await sb.from("mensajes_contacto").update({ leido: datos.get("leido") === "1" }).eq("id", id.data);
  revalidatePath("/admin/mensajes");
}
