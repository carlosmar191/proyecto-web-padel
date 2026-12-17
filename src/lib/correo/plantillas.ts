import { formatearPrecio } from "@/lib/formato";
import { formatearFechaLarga, formatearFranja } from "@/lib/reservas/presentacion";

export type TipoAviso = "reserva_confirmada" | "reserva_pendiente" | "reserva_cancelada";

export type DatosAviso = {
  nombre: string;
  codigo: string;
  pista: string;
  inicio: string;
  fin: string;
  precio_centimos: number;
  club: string;
  direccion: string;
  enlace: string;
  motivo?: string | null;
};

const ASUNTOS: Record<TipoAviso, (d: DatosAviso) => string> = {
  reserva_confirmada: (d) => `Reserva confirmada · ${d.codigo}`,
  reserva_pendiente: (d) => `Reserva recibida · ${d.codigo}`,
  reserva_cancelada: (d) => `Reserva cancelada · ${d.codigo}`,
};

const INTRO: Record<TipoAviso, string> = {
  reserva_confirmada: "Tu reserva está confirmada. Te esperamos en la pista.",
  reserva_pendiente: "Hemos recibido tu reserva. El club la confirmará en breve.",
  reserva_cancelada: "Tu reserva se ha cancelado y la pista vuelve a estar libre.",
};

/** Texto plano y HTML sencillo del correo. Sin datos inventados: solo lo que hay en la reserva. */
export function componerAviso(tipo: TipoAviso, d: DatosAviso) {
  const lineas = [
    ["Código", d.codigo],
    ["Pista", d.pista],
    ["Día", formatearFechaLarga(d.inicio)],
    ["Hora", formatearFranja(d.inicio, d.fin)],
    ["Importe", formatearPrecio(d.precio_centimos)],
  ];
  if (tipo === "reserva_cancelada" && d.motivo) lineas.push(["Motivo", d.motivo]);
  const asunto = ASUNTOS[tipo](d);
  const texto = [
    `Hola, ${d.nombre}:`,
    "",
    INTRO[tipo],
    "",
    ...lineas.map(([k, v]) => `${k}: ${v}`),
    "",
    `Ver la reserva: ${d.enlace}`,
    "",
    d.club,
    d.direccion,
  ].join("\n");
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f4f5f0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111">
<div style="max-width:520px;margin:0 auto;padding:24px">
<p style="font-weight:800;letter-spacing:.04em;text-transform:uppercase;margin:0 0 16px">${esc(d.club)}</p>
<div style="background:#fff;border-radius:16px;padding:24px">
<p style="margin:0 0 8px">Hola, ${esc(d.nombre)}:</p>
<p style="margin:0 0 20px">${esc(INTRO[tipo])}</p>
<table style="width:100%;border-collapse:collapse;font-size:15px">${lineas
    .map(([k, v]) => `<tr><td style="padding:6px 0;color:#666">${esc(k)}</td><td style="padding:6px 0;text-align:right;font-weight:600">${esc(v)}</td></tr>`)
    .join("")}</table>
<p style="margin:24px 0 0"><a href="${esc(d.enlace)}" style="display:inline-block;background:#c6f432;color:#0b0d0c;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:999px">Ver la reserva</a></p>
</div>
<p style="font-size:12px;color:#777;margin:16px 0 0">${esc(d.direccion)}</p>
</div></body></html>`;
  return { asunto, texto, html };
}
