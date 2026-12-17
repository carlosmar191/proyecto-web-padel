import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Info } from "lucide-react";
import { CabeceraPagina } from "@/components/cabecera-pagina";
import { Leyenda, RejillaDisponibilidad } from "@/components/rejilla-disponibilidad";
import { Pendiente } from "@/components/pendiente";
import { clientePublico } from "@/lib/supabase/publico";
import { perfilActual } from "@/lib/supabase/servidor";
import { obtenerConfiguracion } from "@/lib/datos/publico";
import { SelectorReserva } from "./selector";
import { construirRejilla, hoyMadrid, sumarDias, type Disponibilidad } from "@/lib/reservas/franjas";

export const metadata: Metadata = {
  title: "Reservar pista de pádel en La Roda",
  description: "Consulta la disponibilidad de las pistas de Club Pádel La Roda y reserva online.",
  alternates: { canonical: "/reservar" },
};

const fmtDia = new Intl.DateTimeFormat("es-ES", { weekday: "short", timeZone: "UTC" });
const fmtNum = new Intl.DateTimeFormat("es-ES", { day: "numeric", timeZone: "UTC" });
const fmtMes = new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: "UTC" });
const fmtLarga = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

async function Contenido({ searchParams }: { searchParams: PageProps<"/reservar">["searchParams"] }) {
  const sp = await searchParams;
  await connection(); // la fecha de hoy se calcula en cada petición
  const hoy = hoyMadrid();
  const pedida = typeof sp.fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.fecha) ? sp.fecha : hoy;
  const sb = clientePublico();
  if (!sb) {
    return <Pendiente titulo="Reservas pendientes de activar">La reserva online estará disponible cuando se conecte la base de datos del club.</Pendiente>;
  }

  const { data, error } = await sb.rpc("disponibilidad", { p_fecha: pedida });
  const disp = data as unknown as Disponibilidad | null;
  if (error || !disp) {
    return (
      <Pendiente titulo="Fecha no disponible">
        Solo se puede consultar la disponibilidad de los próximos días.{" "}
        <Link href="/reservar" className="text-lima underline">Volver a hoy</Link>
      </Pendiente>
    );
  }

  const rejilla = construirRejilla(disp);
  const [perfil, club] = await Promise.all([perfilActual(), obtenerConfiguracion()]);
  const texto = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const dias = Array.from({ length: 14 }, (_, i) => sumarDias(hoy, i));

  return (
    <div className="space-y-6">
      <nav aria-label="Elegir fecha" className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
        <ul className="flex gap-2 pb-1">
          {dias.map((d) => {
            const fecha = new Date(`${d}T00:00:00Z`);
            const actual = d === pedida;
            return (
              <li key={d}>
                <Link
                  href={`/reservar?fecha=${d}${texto("pista") ? `&pista=${texto("pista")}` : ""}`}
                  aria-current={actual ? "date" : undefined}
                  scroll={false}
                  className={`flex w-16 flex-col items-center rounded-2xl border py-2.5 transition-colors ${
                    actual ? "border-lima bg-lima text-fondo" : "border-borde bg-superficie hover:border-borde-fuerte"
                  }`}
                >
                  <span className="text-[0.7rem] font-semibold uppercase opacity-80">{d === hoy ? "Hoy" : fmtDia.format(fecha)}</span>
                  <span className="font-display text-2xl leading-tight font-extrabold">{fmtNum.format(fecha)}</span>
                  <span className="text-[0.7rem] uppercase opacity-70">{fmtMes.format(fecha)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <h2 className="text-2xl font-bold uppercase first-letter:uppercase">{fmtLarga.format(new Date(`${pedida}T00:00:00Z`))}</h2>
        <Leyenda />
      </div>

      {!disp.pistas.length ? (
        <Pendiente titulo="Sin pistas publicadas">El club aún no ha publicado sus pistas.</Pendiente>
      ) : !rejilla.horas.length ? (
        <Pendiente titulo="Cerrado">No hay horario de apertura para este día.</Pendiente>
      ) : disp.reservas_habilitadas ? (
        <SelectorReserva
          disp={disp}
          conectado={Boolean(perfil)}
          jugadores={{ pedir: club.pedir_nombres_jugadores, maximo: club.jugadores_por_reserva }}
          preseleccion={{ pista: texto("pista"), hora: texto("hora"), duracion: Number(texto("duracion")) || undefined }}
        />
      ) : (
        <RejillaDisponibilidad rejilla={rejilla} />
      )}

      {!disp.reservas_habilitadas ? (
        <p className="flex gap-3 rounded-2xl border border-info/30 bg-info/10 p-4 text-sm text-info">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          La reserva online aún no está activada por el club. Puedes consultar la disponibilidad y reservar por teléfono.
        </p>
      ) : null}
    </div>
  );
}

export default function PaginaReservar({ searchParams }: PageProps<"/reservar">) {
  return (
    <>
      <CabeceraPagina etiqueta="Reservas" titulo="Reservar pista">
        Elige el día y consulta qué pistas y horas quedan libres.
      </CabeceraPagina>
      <section className="contenedor pt-10">
        <Suspense fallback={<div className="tarjeta h-96 animate-pulse" aria-label="Cargando disponibilidad" />}>
          <Contenido searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
