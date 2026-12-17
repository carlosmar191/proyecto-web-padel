import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatearPrecio } from "@/lib/formato";
import { ESTADOS_RESERVA, formatearFechaCorta, formatearFranja } from "@/lib/reservas/presentacion";

export type ReservaLista = {
  id: string; codigo: string; inicio: string; fin: string; estado: string; precio_centimos: number;
  pista: { nombre: string } | null;
};

export function EstadoReserva({ estado }: { estado: string }) {
  const e = ESTADOS_RESERVA[estado] ?? ESTADOS_RESERVA.pendiente;
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${e.clase}`}>{e.texto}</span>;
}

export function TarjetaReserva({ r }: { r: ReservaLista }) {
  return (
    <Link href={`/cuenta/reservas/${r.codigo}`} className="tarjeta group flex items-center gap-4 p-4 transition-colors hover:border-borde-fuerte">
      <div className="grid w-14 shrink-0 place-items-center rounded-xl bg-superficie-2 py-2 text-center">
        <span className="text-[0.65rem] font-semibold text-texto-3 uppercase">{formatearFechaCorta(r.inicio).split(" ")[0]}</span>
        <span className="font-display text-2xl leading-none font-extrabold">{new Intl.DateTimeFormat("es-ES", { day: "numeric", timeZone: "Europe/Madrid" }).format(new Date(r.inicio))}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{r.pista?.nombre ?? "Pista"} · {formatearFranja(r.inicio, r.fin)}</p>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-texto-2">
          <EstadoReserva estado={r.estado} /> {formatearPrecio(r.precio_centimos)}
        </p>
      </div>
      <ChevronRight className="size-5 text-texto-3 group-hover:text-lima" aria-hidden="true" />
    </Link>
  );
}
