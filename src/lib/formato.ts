export const ZONA_HORARIA = "Europe/Madrid";

const euros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
export function formatearPrecio(centimos: number) {
  return euros.format(centimos / 100);
}

export const DIAS_SEMANA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;

/** "09:00:00" -> "09:00"; "24:00:00" -> "24:00" */
export function formatearHora(hora: string) {
  return hora.slice(0, 5);
}

export function formatearDuracion(minutos: number) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Agrupa días consecutivos con los mismos valores: [1,2,3,6] -> "Lunes a Miércoles, Sábado" */
export function describirDias(dias: number[]) {
  const ordenados = [...new Set(dias)].sort((a, b) => a - b);
  if (ordenados.length === 7) return "Todos los días";
  const tramos: number[][] = [];
  for (const d of ordenados) {
    const ultimo = tramos.at(-1);
    if (ultimo && ultimo.at(-1) === d - 1) ultimo.push(d);
    else tramos.push([d]);
  }
  return tramos
    .map((t) => (t.length === 1 ? DIAS_SEMANA[t[0] - 1] : `${DIAS_SEMANA[t[0] - 1]} a ${DIAS_SEMANA[t.at(-1)! - 1].toLowerCase()}`))
    .join(", ");
}

export function enlaceTelefono(telefono: string) {
  return `tel:${telefono.replace(/[^+0-9]/g, "")}`;
}
