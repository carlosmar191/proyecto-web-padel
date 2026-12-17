import "server-only";
import { after } from "next/server";
import { clienteServicio } from "@/lib/supabase/servicio";
import { SITE_URL } from "@/lib/supabase/entorno";
import { componerAviso, type TipoAviso } from "./plantillas";

/** Hay proveedor de correo configurado (Resend). Sin él los avisos quedan registrados como "sin_configurar". */
export const correoConfigurado = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_REMITENTE);

/**
 * Registra el aviso de una reserva en `notificaciones` (bandeja de salida) y, si hay proveedor,
 * intenta enviarlo cuando la respuesta ya se ha mandado al usuario. Nunca lanza errores:
 * un fallo de correo no debe deshacer ni bloquear una reserva.
 */
export async function avisarReserva(tipo: TipoAviso, reservaId: string) {
  try {
    const sb = clienteServicio();
    if (!sb) return;
    const [{ data: r }, { data: club }] = await Promise.all([
      sb.from("reservas")
        .select("id, codigo, inicio, fin, precio_centimos, motivo_cancelacion, perfil_id, perfil:perfiles!reservas_perfil_id_fkey(email, nombre), pista:pistas(nombre)")
        .eq("id", reservaId)
        .single(),
      sb.from("configuracion_club").select("nombre, direccion").eq("id", 1).single(),
    ]);
    // Reservas manuales sin cuenta: no hay correo al que avisar.
    if (!r?.perfil?.email) return;
    const { asunto, texto } = componerAviso(tipo, {
      nombre: r.perfil.nombre || "jugador",
      codigo: r.codigo,
      pista: r.pista?.nombre ?? "Pista",
      inicio: r.inicio,
      fin: r.fin,
      precio_centimos: r.precio_centimos,
      club: club?.nombre ?? "Club Pádel La Roda",
      direccion: club?.direccion ?? "",
      enlace: `${SITE_URL}/cuenta/reservas/${r.codigo}`,
      motivo: r.motivo_cancelacion,
    });
    const { data: n } = await sb.from("notificaciones").insert({
      perfil_id: r.perfil_id,
      destinatario: r.perfil.email,
      tipo,
      asunto,
      contenido: texto,
      reserva_id: r.id,
      estado: correoConfigurado() ? "pendiente" : "sin_configurar",
    }).select("id").single();
    if (n && correoConfigurado()) after(() => enviarNotificacion(n.id));
  } catch (e) {
    console.error("[avisos] no se pudo registrar el aviso", e);
  }
}

/** Envía una notificación pendiente por Resend y guarda el resultado. Reutilizable por un proceso de reintentos. */
export async function enviarNotificacion(id: string) {
  const sb = clienteServicio();
  if (!sb || !correoConfigurado()) return;
  const { data: n } = await sb.from("notificaciones").select("*").eq("id", id).eq("estado", "pendiente").single();
  if (!n) return;
  const { data: r } = n.reserva_id
    ? await sb.from("reservas").select("codigo, inicio, fin, precio_centimos, motivo_cancelacion, perfil:perfiles!reservas_perfil_id_fkey(nombre), pista:pistas(nombre)").eq("id", n.reserva_id).single()
    : { data: null };
  const { data: club } = await sb.from("configuracion_club").select("nombre, direccion").eq("id", 1).single();
  const html = r
    ? componerAviso(n.tipo as TipoAviso, {
        nombre: r.perfil?.nombre || "jugador",
        codigo: r.codigo,
        pista: r.pista?.nombre ?? "Pista",
        inicio: r.inicio,
        fin: r.fin,
        precio_centimos: r.precio_centimos,
        club: club?.nombre ?? "",
        direccion: club?.direccion ?? "",
        enlace: `${SITE_URL}/cuenta/reservas/${r.codigo}`,
        motivo: r.motivo_cancelacion,
      }).html
    : undefined;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `notificacion-${n.id}`,
      },
      body: JSON.stringify({ from: process.env.EMAIL_REMITENTE, to: [n.destinatario], subject: n.asunto, text: n.contenido, html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) {
      await sb.from("notificaciones").update({ estado: "enviada", enviada_en: new Date().toISOString(), error: null }).eq("id", n.id);
    } else {
      const cuerpo = (await res.text()).slice(0, 500);
      await sb.from("notificaciones").update({ estado: "fallida", error: `HTTP ${res.status}: ${cuerpo}` }).eq("id", n.id);
    }
  } catch (e) {
    await sb.from("notificaciones").update({ estado: "fallida", error: String(e).slice(0, 500) }).eq("id", n.id);
  }
}
