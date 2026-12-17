import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { GraficoPista } from "./grafico-pista";
import { urlImagen, type Pista } from "@/lib/datos/publico";

const ESTADOS: Record<string, { texto: string; clase: string }> = {
  activa: { texto: "Operativa", clase: "text-lima border-lima/30 bg-lima/10" },
  mantenimiento: { texto: "En mantenimiento", clase: "text-aviso border-aviso/30 bg-aviso/10" },
  inactiva: { texto: "No disponible", clase: "text-texto-3 border-borde-fuerte" },
};

export function EstadoPista({ estado }: { estado: string }) {
  const e = ESTADOS[estado] ?? ESTADOS.inactiva;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${e.clase}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {e.texto}
    </span>
  );
}

export function TarjetaPista({ pista, nivel = "h3" }: { pista: Pista; nivel?: "h2" | "h3" }) {
  const Titulo = nivel;
  const foto = pista.fotos[0];
  return (
    <Link
      href={`/pistas/${pista.slug}`}
      className="tarjeta group flex flex-col overflow-hidden transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-borde-fuerte"
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-borde">
        {foto ? (
          <Image
            src={urlImagen("pistas", foto.ruta)}
            alt={foto.texto_alternativo || pista.nombre}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <GraficoPista numero={pista.numero} className="size-full transition-transform duration-500 group-hover:scale-[1.03]" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <Titulo className="text-2xl font-bold uppercase">{pista.nombre}</Titulo>
          <ArrowUpRight className="size-5 text-texto-3 transition-colors group-hover:text-lima" aria-hidden="true" />
        </div>
        <EstadoPista estado={pista.estado} />
        {pista.caracteristicas.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {pista.caracteristicas.map((c) => (
              <li key={c} className="rounded-md bg-superficie-2 px-2 py-1 text-xs text-texto-2">
                {c}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Link>
  );
}
