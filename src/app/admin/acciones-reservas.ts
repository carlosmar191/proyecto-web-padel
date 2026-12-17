"use server";

import { avisarReserva } from "@/lib/correo/avisos";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { clienteStaff } from "@/lib/admin/guardia";
import { mensajeError } from "@/lib/reservas/errores";
import { instanteMadrid } from "@/lib/reservas/franjas";

export type EstadoAdmin = { ok?: boolean; mensaje?: string; errores?: Record<string, string> };

const ESTADOS = ["pendiente", "confirmada", "cancelada", "completada", "no_presentada"] as const;

export async function cambiarEstado(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const r = z.object({ id: z.uuid(), estado: z.enum(ESTADOS), motivo: z.string().max(500).optional() })
    .safeParse({ id: datos.get("id"), estado: datos.get("estado"), motivo: datos.get("motivo") || undefined });
  if (!r.success) return { mensaje: "Datos no válidos." };
  const { sb } = await clienteStaff();
  const { data: antes } = await sb.from("reservas").select("estado").eq("id", r.data.id).single();
  const { error } = await sb.rpc("cambiar_estado_reserva", { p_reserva: r.data.id, p_estado: r.data.estado, p_motivo: r.data.motivo });
  if (error) return { mensaje: mensajeError(error) };
  // Avisar al cliente solo de los cambios que le afectan.
  if (antes?.estado !== r.data.estado) {
    if (r.data.estado === "cancelada") await avisarReserva("reserva_cancelada", r.data.id);
    else if (r.data.estado === "confirmada" && antes?.estado === "pendiente") await avisarReserva("reserva_confirmada", r.data.id);
  }
  revalidatePath("/admin", "layout");
  return { ok: true, mensaje: "Estado actualizado." };
}

export async function actualizarCobroYNotas(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const r = z.object({ id: z.uuid(), notas: z.string().max(2000) }).safeParse({ id: datos.get("id"), notas: datos.get("notas") ?? "" });
  if (!r.success) return { mensaje: "Datos no válidos." };
  const { sb } = await clienteStaff();
  const { error } = await sb.from("reservas")
    .update({ pagado: datos.get("pagado") === "on", notas: r.data.notas.trim() || null })
    .eq("id", r.data.id);
  if (error) return { mensaje: "No se ha podido guardar." };
  revalidatePath("/admin", "layout");
  return { ok: true, mensaje: "Guardado." };
}

export async function crearReservaManual(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const r = z.object({
    pista: z.uuid({ error: "Elige una pista." }),
    fecha: z.iso.date({ error: "Fecha no válida." }),
    hora: z.string().regex(/^\d{2}:\d{2}$/, "Hora no válida."),
    duracion: z.coerce.number().int().min(15).max(600),
    cliente: z.string().trim().max(200),
    nombre: z.string().trim().max(120),
    telefono: z.string().trim().max(20),
    precio: z.string().trim().regex(/^(\d+([.,]\d{1,2})?)?$/, "Precio no válido."),
    notas: z.string().trim().max(2000),
  }).safeParse(Object.fromEntries(["pista", "fecha", "hora", "duracion", "cliente", "nombre", "telefono", "precio", "notas"].map((k) => [k, datos.get(k) ?? ""])));
  if (!r.success) {
    const errores: Record<string, string> = {};
    for (const i of r.error.issues) errores[String(i.path[0])] ??= i.message;
    return { errores };
  }
  const d = r.data;
  const { sb } = await clienteStaff();

  let perfilId: string | undefined;
  if (d.cliente) {
    const { data: p } = await sb.from("perfiles").select("id").ilike("email", d.cliente).maybeSingle();
    if (!p) return { errores: { cliente: "No hay ningún cliente registrado con ese correo." } };
    perfilId = p.id;
  } else if (!d.nombre) {
    return { errores: { nombre: "Indica el correo de un cliente registrado o un nombre de contacto." } };
  }

  const { data, error } = await sb.rpc("crear_reserva_admin", {
    p_pista: d.pista,
    p_inicio: instanteMadrid(d.fecha, d.hora).toISOString(),
    p_duracion: d.duracion,
    p_perfil: perfilId,
    p_nombre_contacto: d.nombre || undefined,
    p_telefono_contacto: d.telefono || undefined,
    p_precio_manual: d.precio ? Math.round(Number(d.precio.replace(",", ".")) * 100) : undefined,
    p_notas: d.notas || undefined,
  });
  if (error || !data) return { mensaje: mensajeError(error) };
  if (perfilId) await avisarReserva(data.estado === "confirmada" ? "reserva_confirmada" : "reserva_pendiente", data.id);
  revalidatePath("/admin", "layout");
  redirect(`/admin/reservas/${data.codigo}?nueva=1`);
}

export async function crearBloqueo(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const r = z.object({
    pista: z.uuid({ error: "Elige una pista." }),
    fecha: z.iso.date(),
    desde: z.string().regex(/^\d{2}:\d{2}$/),
    hasta: z.string().regex(/^\d{2}:\d{2}$/),
    tipo: z.enum(["mantenimiento", "evento", "torneo", "clase", "otro"]),
    motivo: z.string().trim().max(300),
  }).safeParse(Object.fromEntries(["pista", "fecha", "desde", "hasta", "tipo", "motivo"].map((k) => [k, datos.get(k) ?? ""])));
  if (!r.success) return { mensaje: "Revisa los datos del bloqueo." };
  const d = r.data;
  if (d.hasta <= d.desde) return { mensaje: "La hora de fin debe ser posterior a la de inicio." };
  const { sb, perfil } = await clienteStaff();
  const { error } = await sb.from("bloqueos_pistas").insert({
    pista_id: d.pista,
    inicio: instanteMadrid(d.fecha, d.desde).toISOString(),
    fin: instanteMadrid(d.fecha, d.hasta).toISOString(),
    tipo: d.tipo,
    motivo: d.motivo || null,
    creado_por: perfil.id,
  });
  if (error) return { mensaje: "No se ha podido crear el bloqueo." };
  revalidatePath("/admin", "layout");
  return { ok: true, mensaje: "Bloqueo creado." };
}

export async function borrarBloqueo(datos: FormData) {
  const id = z.uuid().safeParse(datos.get("id"));
  if (!id.success) return;
  const { sb } = await clienteStaff();
  await sb.from("bloqueos_pistas").delete().eq("id", id.data);
  revalidatePath("/admin", "layout");
}
