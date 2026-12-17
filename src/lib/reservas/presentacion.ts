const fechaLarga = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });
const fechaCorta = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/Madrid" });
const hora = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });

export const formatearFechaLarga = (iso: string) => fechaLarga.format(new Date(iso));
export const formatearFechaCorta = (iso: string) => fechaCorta.format(new Date(iso));
export const formatearFranja = (inicio: string, fin: string) => `${hora.format(new Date(inicio))}–${hora.format(new Date(fin))}`;
export const minutosEntre = (inicio: string, fin: string) => Math.round((new Date(fin).getTime() - new Date(inicio).getTime()) / 60000);

export const ESTADOS_RESERVA: Record<string, { texto: string; clase: string }> = {
  pendiente: { texto: "Pendiente", clase: "text-aviso border-aviso/30 bg-aviso/10" },
  confirmada: { texto: "Confirmada", clase: "text-lima border-lima/30 bg-lima/10" },
  cancelada: { texto: "Cancelada", clase: "text-peligro border-peligro/30 bg-peligro/10" },
  completada: { texto: "Jugada", clase: "text-texto-2 border-borde-fuerte" },
  no_presentada: { texto: "No presentada", clase: "text-texto-3 border-borde-fuerte" },
};

/** ¿Puede el cliente cancelar online según la política configurada? */
export function cancelablePorCliente(r: { estado: string; inicio: string }, horasMinimas: number | null, ahora = Date.now()) {
  if (!["pendiente", "confirmada"].includes(r.estado)) return false;
  if (horasMinimas === null) return false;
  return new Date(r.inicio).getTime() - ahora >= horasMinimas * 3600_000;
}

/** Separa reservas en próximas (activas y sin terminar) e historial (más recientes primero). */
export function separarReservas<T extends { estado: string; fin: string }>(reservas: T[], ahora = Date.now()) {
  const proximas = reservas.filter((r) => ["pendiente", "confirmada"].includes(r.estado) && new Date(r.fin).getTime() > ahora);
  const anteriores = reservas.filter((r) => !proximas.includes(r)).reverse();
  return { proximas, anteriores };
}
