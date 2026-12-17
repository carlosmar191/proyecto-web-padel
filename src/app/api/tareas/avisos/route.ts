import { timingSafeEqual } from "node:crypto";
import { clienteServicio } from "@/lib/supabase/servicio";
import { correoConfigurado, enviarNotificacion } from "@/lib/correo/avisos";

/**
 * Reintenta los avisos pendientes (p. ej. si el servidor se reinició antes de enviarlos).
 * Pensado para un cron (Vercel Cron) con la cabecera `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(peticion: Request) {
  const secreto = process.env.CRON_SECRET;
  const recibido = peticion.headers.get("authorization") ?? "";
  const esperado = `Bearer ${secreto}`;
  const ok = Boolean(secreto) && recibido.length === esperado.length && timingSafeEqual(Buffer.from(recibido), Buffer.from(esperado));
  if (!ok) return new Response("No autorizado", { status: 401 });
  const sb = clienteServicio();
  if (!sb || !correoConfigurado()) return Response.json({ enviados: 0, motivo: "correo sin configurar" });
  const haceUnMinuto = new Date(Date.now() - 60_000).toISOString();
  const { data } = await sb.from("notificaciones").select("id")
    .eq("estado", "pendiente").lte("programada_para", haceUnMinuto).order("programada_para").limit(20);
  for (const n of data ?? []) await enviarNotificacion(n.id);
  return Response.json({ procesados: data?.length ?? 0 });
}
