"use server";

import { avisarReserva } from "@/lib/correo/avisos";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clientePublico } from "@/lib/supabase/publico";
import { clienteServidor } from "@/lib/supabase/servidor";
import { mensajeError } from "@/lib/reservas/errores";

const entrada = z.object({
  pista: z.uuid(),
  inicio: z.iso.datetime({ offset: true }),
  duracion: z.coerce.number().int().min(15).max(600),
});

export type Presupuesto = { ok: true; precio_centimos: number } | { ok: false; mensaje: string };

/** Precio orientativo para mostrar antes de confirmar. El definitivo se recalcula al reservar. */
export async function consultarPrecio(pista: string, inicio: string, duracion: number): Promise<Presupuesto> {
  const r = entrada.safeParse({ pista, inicio, duracion });
  if (!r.success) return { ok: false, mensaje: "Datos no válidos." };
  const sb = clientePublico();
  if (!sb) return { ok: false, mensaje: "Reservas no disponibles." };
  const { data, error } = await sb.rpc("calcular_precio", { p_pista: r.data.pista, p_inicio: r.data.inicio, p_duracion: r.data.duracion });
  if (error) return { ok: false, mensaje: mensajeError(error) };
  const fila = data?.[0];
  if (!fila) return { ok: false, mensaje: mensajeError({ message: "TARIFA_NO_CONFIGURADA" }) };
  return { ok: true, precio_centimos: fila.precio_centimos };
}

export type EstadoReserva = { mensaje?: string; codigoError?: string };

export async function confirmarReserva(_p: EstadoReserva, datos: FormData): Promise<EstadoReserva> {
  const r = entrada.safeParse({ pista: datos.get("pista"), inicio: datos.get("inicio"), duracion: datos.get("duracion") });
  if (!r.success) return { mensaje: "Elige pista, hora y duración." };
  const promo = String(datos.get("promocion") ?? "").trim().toUpperCase().slice(0, 30) || null;
  const jugadores = datos.getAll("jugador").map((j) => String(j).trim().slice(0, 120)).filter(Boolean);

  const sb = await clienteServidor();
  const { data: claims } = await sb.auth.getClaims();
  if (!claims?.claims?.sub) return { mensaje: mensajeError({ message: "NO_AUTENTICADO" }), codigoError: "NO_AUTENTICADO" };

  const { data, error } = await sb.rpc("crear_reserva", {
    p_pista: r.data.pista,
    p_inicio: r.data.inicio,
    p_duracion: r.data.duracion,
    p_codigo_promocion: promo ?? undefined,
    p_jugadores: jugadores.length ? jugadores : undefined,
  });
  if (error || !data) return { mensaje: mensajeError(error), codigoError: error?.message };
  await avisarReserva(data.estado === "confirmada" ? "reserva_confirmada" : "reserva_pendiente", data.id);
  redirect(`/cuenta/reservas/${data.codigo}?nueva=1`);
}
