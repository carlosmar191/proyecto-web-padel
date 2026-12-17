import { horaMadrid, type Rejilla, type EstadoFranja } from "@/lib/reservas/franjas";

export const LEYENDA: Record<EstadoFranja, { texto: string; clase: string }> = {
  libre: { texto: "Libre", clase: "bg-lima/15 border-lima/40 text-lima" },
  reservada: { texto: "Reservada", clase: "bg-superficie-2 border-borde text-texto-3 line-through decoration-texto-3/50" },
  bloqueada: { texto: "Bloqueada", clase: "bg-aviso/10 border-aviso/30 text-aviso" },
  mantenimiento: { texto: "Mantenimiento", clase: "bg-aviso/10 border-aviso/30 text-aviso" },
  cerrada: { texto: "Fuera de horario", clase: "border-transparent bg-transparent text-texto-3/40" },
  pasada: { texto: "Hora pasada", clase: "border-transparent bg-transparent text-texto-3/60" },
};

export function Leyenda() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-texto-2">
      {(["libre", "reservada", "bloqueada", "cerrada"] as const).map((e) => (
        <li key={e} className="flex items-center gap-2">
          <span className={`size-3.5 rounded border ${LEYENDA[e].clase} ${e === "cerrada" ? "border-dashed !border-borde" : ""}`} aria-hidden="true" />
          {LEYENDA[e].texto}
        </li>
      ))}
    </ul>
  );
}

/** Rejilla de solo lectura: horas en filas y pistas en columnas. */
export function RejillaDisponibilidad({ rejilla }: { rejilla: Rejilla }) {
  return (
    <div className="tarjeta overflow-x-auto p-2 sm:p-5">
      <table className="w-full border-separate border-spacing-1 text-sm sm:border-spacing-1.5">
        <caption className="sr-only">Disponibilidad por pista y hora</caption>
        <thead>
          <tr>
            <th scope="col" className="w-12 text-left text-xs font-medium text-texto-3 sm:w-16">Hora</th>
            {rejilla.pistas.map(({ pista }) => (
              <th key={pista.id} scope="col" className="min-w-[4.5rem] pb-1 font-display text-base sm:text-lg font-bold uppercase">
                {pista.nombre}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rejilla.horas.map((h, fila) => (
            <tr key={h}>
              <th scope="row" className="pr-1 text-left text-xs font-semibold text-texto-2 tabular-nums">{horaMadrid(h)}</th>
              {rejilla.pistas.map(({ pista, celdas }) => {
                const c = celdas[fila];
                const l = LEYENDA[c.estado];
                return (
                  <td key={pista.id} className={`h-10 rounded-lg border text-center text-xs font-semibold ${l.clase}`}>
                    <span className={c.estado === "libre" ? "" : "sr-only"}>{l.texto}</span>
                    {c.estado !== "libre" ? <span aria-hidden="true">{c.estado === "cerrada" || c.estado === "pasada" ? "·" : "—"}</span> : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
