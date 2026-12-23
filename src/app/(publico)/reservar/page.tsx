import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CabeceraPagina } from "@/components/cabecera-pagina";
import { Pendiente } from "@/components/pendiente";
import { clientePublico } from "@/lib/supabase/publico";
import { perfilActual } from "@/lib/supabase/servidor";
import { obtenerConfiguracion } from "@/lib/datos/publico";
import { ReservaInteractiva } from "./interactiva";
import { hoyMadrid, type Disponibilidad } from "@/lib/reservas/franjas";

export const metadata: Metadata = {
  title: "Reservar pista de pádel en La Roda",
  description: "Consulta la disponibilidad de las pistas de Club Pádel La Roda y reserva online.",
  alternates: { canonical: "/reservar" },
};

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

  const [perfil, club] = await Promise.all([perfilActual(), obtenerConfiguracion()]);
  const texto = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  return (
    <ReservaInteractiva
      hoy={hoy}
      fechaInicial={pedida}
      dispInicial={disp}
      conectado={Boolean(perfil)}
      jugadores={{ pedir: club.pedir_nombres_jugadores, maximo: club.jugadores_por_reserva }}
      preseleccion={{ pista: texto("pista"), hora: texto("hora"), duracion: Number(texto("duracion")) || undefined }}
    />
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
