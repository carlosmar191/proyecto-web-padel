import { describirDias, formatearDuracion, formatearHora, formatearPrecio } from "@/lib/formato";
import type { ReglaPrecio } from "@/lib/datos/publico";

export function ListaTarifas({ tarifas, nombresPistas }: { tarifas: ReglaPrecio[]; nombresPistas?: Record<string, string> }) {
  return (
    <ul className="divide-y divide-borde">
      {tarifas.map((t) => {
        const franjaCompleta = t.hora_desde.startsWith("00:00") && t.hora_hasta.startsWith("23:59");
        return (
          <li key={t.id} className="flex items-start justify-between gap-4 py-3.5">
            <div className="min-w-0">
              <p className="font-semibold">{t.nombre}</p>
              <p className="text-sm text-texto-2">
                {describirDias(t.dias_semana)}
                {franjaCompleta ? "" : ` · ${formatearHora(t.hora_desde)}–${formatearHora(t.hora_hasta)}`}
                {t.pista_id && nombresPistas?.[t.pista_id] ? ` · ${nombresPistas[t.pista_id]}` : ""}
              </p>
              {t.descripcion ? <p className="mt-1 text-sm text-texto-3">{t.descripcion}</p> : null}
            </div>
            <p className="shrink-0 text-right">
              <span className="font-display text-2xl font-bold text-lima tabular-nums">{formatearPrecio(t.precio_centimos)}</span>
              <span className="block text-xs text-texto-3">
                {t.duracion_minutos ? `${formatearDuracion(t.duracion_minutos)} de pista` : "por hora de pista"}
              </span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
