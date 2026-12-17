"use server";

import { avisarReserva } from "@/lib/correo/avisos";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clienteServidor } from "@/lib/supabase/servidor";
import { mensajeError } from "@/lib/reservas/errores";

export type EstadoAccion = { ok?: boolean; mensaje?: string; errores?: Record<string, string> };

export async function actualizarPerfil(_p: EstadoAccion, datos: FormData): Promise<EstadoAccion> {
  const r = z
    .object({
      nombre: z.string().trim().min(2, "Indica tu nombre.").max(80),
      apellidos: z.string().trim().min(2, "Indica tus apellidos.").max(120),
      telefono: z.string().trim().regex(/^\+?[0-9 ]{9,20}$/, "Teléfono no válido."),
    })
    .safeParse(Object.fromEntries(["nombre", "apellidos", "telefono"].map((k) => [k, datos.get(k)])));
  if (!r.success) {
    const errores: Record<string, string> = {};
    for (const i of r.error.issues) errores[String(i.path[0])] ??= i.message;
    return { errores };
  }
  const sb = await clienteServidor();
  const { data } = await sb.auth.getClaims();
  if (!data?.claims?.sub) return { mensaje: "Tu sesión ha caducado. Vuelve a entrar." };
  const { error } = await sb
    .from("perfiles")
    .update({ ...r.data, acepta_comunicaciones: datos.get("comunicaciones") === "on" })
    .eq("id", data.claims.sub);
  if (error) return { mensaje: "No se han podido guardar los cambios." };
  revalidatePath("/cuenta");
  return { ok: true, mensaje: "Datos guardados." };
}

export async function cancelarReserva(_p: EstadoAccion, datos: FormData): Promise<EstadoAccion> {
  const id = z.uuid().safeParse(datos.get("reserva"));
  if (!id.success) return { mensaje: "Reserva no válida." };
  const sb = await clienteServidor();
  const { data, error } = await sb.rpc("cancelar_reserva", { p_reserva: id.data, p_motivo: "Cancelada por el cliente" });
  if (error) return { mensaje: mensajeError(error) };
  if (data) await avisarReserva("reserva_cancelada", data.id);
  revalidatePath("/cuenta");
  const codigo = String(datos.get("codigo") ?? "");
  if (/^LR-[0-9A-F]{8}$/.test(codigo)) redirect(`/cuenta/reservas/${codigo}?cancelada=1`);
  return { ok: true, mensaje: "Reserva cancelada. La franja vuelve a estar libre." };
}
