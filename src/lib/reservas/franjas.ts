/**
 * Cálculo de la rejilla de disponibilidad a partir de la respuesta de la
 * función disponibilidad() de la base de datos. Lógica pura y probada.
 * La base de datos vuelve a validar todo al confirmar: esto es solo visual.
 */

export type Intervalo = { inicio: string; fin: string };
export type PistaDisponibilidad = {
  id: string;
  nombre: string;
  slug: string;
  estado: "activa" | "mantenimiento" | "inactiva";
  apertura: Intervalo[];
  ocupado: Intervalo[];
  bloqueado: (Intervalo & { tipo: string })[];
};
export type Disponibilidad = {
  fecha: string;
  zona_horaria: string;
  ahora: string;
  reservas_habilitadas: boolean;
  duraciones_permitidas: number[];
  intervalo_inicio_minutos: number;
  antelacion_minima_minutos: number;
  pistas: PistaDisponibilidad[];
};

export type EstadoFranja = "libre" | "reservada" | "bloqueada" | "cerrada" | "pasada" | "mantenimiento";
export type Celda = { inicio: number; fin: number; estado: EstadoFranja };
export type Rejilla = { horas: number[]; pistas: { pista: PistaDisponibilidad; celdas: Celda[] }[] };

const ms = (iso: string) => new Date(iso).getTime();
const solapa = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 && b0 < a1;

export function construirRejilla(d: Disponibilidad): Rejilla {
  const paso = d.intervalo_inicio_minutos * 60_000;
  const limite = ms(d.ahora) + d.antelacion_minima_minutos * 60_000;
  const aperturas = d.pistas.flatMap((p) => p.apertura);
  if (!aperturas.length) return { horas: [], pistas: d.pistas.map((pista) => ({ pista, celdas: [] })) };

  const desde = Math.min(...aperturas.map((a) => ms(a.inicio)));
  const hasta = Math.max(...aperturas.map((a) => ms(a.fin)));
  const horas: number[] = [];
  for (let t = desde; t + paso <= hasta; t += paso) horas.push(t);

  return {
    horas,
    pistas: d.pistas.map((pista) => ({
      pista,
      celdas: horas.map((t) => {
        const fin = t + paso;
        let estado: EstadoFranja = "libre";
        const abierta = pista.apertura.some((a) => ms(a.inicio) <= t && ms(a.fin) >= fin);
        if (!abierta) estado = "cerrada";
        else if (pista.estado !== "activa") estado = "mantenimiento";
        else if (pista.ocupado.some((o) => solapa(t, fin, ms(o.inicio), ms(o.fin)))) estado = "reservada";
        else if (pista.bloqueado.some((b) => solapa(t, fin, ms(b.inicio), ms(b.fin)))) estado = "bloqueada";
        else if (t < limite) estado = "pasada";
        return { inicio: t, fin, estado };
      }),
    })),
  };
}

/**
 * ¿Se puede empezar una reserva de `duracion` minutos en la celda `indice`?
 * Requiere que todas las celdas que cubre estén libres y sean consecutivas.
 */
export function puedeEmpezar(celdas: Celda[], indice: number, duracion: number, intervalo: number) {
  const necesarias = Math.ceil(duracion / intervalo);
  if (indice + necesarias > celdas.length) return false;
  for (let i = 0; i < necesarias; i++) {
    const c = celdas[indice + i];
    if (c.estado !== "libre") return false;
    if (i > 0 && celdas[indice + i - 1].fin !== c.inicio) return false;
  }
  return true;
}

const formatoHora = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
export function horaMadrid(t: number | string | Date) {
  return formatoHora.format(new Date(t));
}

/** Fecha de hoy (YYYY-MM-DD) en Madrid */
export function hoyMadrid(ahora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(ahora);
}

export function sumarDias(fecha: string, dias: number) {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

const fmtFecha = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" });
/**
 * Instante (Date) que corresponde a una fecha y hora locales de Madrid.
 * Prueba los dos desfases posibles (+01:00 invierno, +02:00 verano).
 */
export function instanteMadrid(fecha: string, hora = "00:00"): Date {
  for (const desfase of ["+01:00", "+02:00"]) {
    const d = new Date(`${fecha}T${hora}:00${desfase}`);
    if (fmtFecha.format(d) === fecha && horaMadrid(d) === hora) return d;
  }
  return new Date(`${fecha}T${hora}:00+01:00`);
}

/** Lunes (YYYY-MM-DD) de la semana de una fecha */
export function lunesDe(fecha: string) {
  const dow = new Date(`${fecha}T12:00:00Z`).getUTCDay() || 7;
  return sumarDias(fecha, 1 - dow);
}

/** Fecha (YYYY-MM-DD) en Madrid de un instante */
export const fechaMadrid = (t: string | Date) => fmtFecha.format(new Date(t));
/** Valor para <input type="datetime-local"> en hora de Madrid */
export const fechaHoraMadrid = (t: string | Date) => `${fechaMadrid(t)}T${horaMadrid(t)}`;
