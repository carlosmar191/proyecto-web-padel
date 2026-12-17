import { DIAS_SEMANA, formatearHora } from "@/lib/formato";
import type { HorarioSemanal } from "@/lib/datos/publico";

/** Horario general del club (filas sin pista) agrupado por día. */
export function ResumenHorario({ semanal }: { semanal: HorarioSemanal[] }) {
  const generales = semanal.filter((h) => h.pista_id === null);
  return (
    <dl className="divide-y divide-borde">
      {DIAS_SEMANA.map((dia, i) => {
        const franjas = generales.filter((h) => h.dia_semana === i + 1);
        return (
          <div key={dia} className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-texto-2">{dia}</dt>
            <dd className="font-semibold tabular-nums">
              {franjas.length
                ? franjas.map((f) => `${formatearHora(f.hora_apertura)}–${formatearHora(f.hora_cierre)}`).join(" · ")
                : <span className="text-texto-3">Cerrado</span>}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
