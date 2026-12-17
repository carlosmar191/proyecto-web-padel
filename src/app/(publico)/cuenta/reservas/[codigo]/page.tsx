import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, CalendarDays, Clock, MapPin, Receipt, Users } from "lucide-react";
import { clienteServidor, perfilActual } from "@/lib/supabase/servidor";
import { obtenerConfiguracion } from "@/lib/datos/publico";
import { formatearDuracion, formatearPrecio } from "@/lib/formato";
import { cancelablePorCliente, formatearFechaLarga, formatearFranja, minutosEntre } from "@/lib/reservas/presentacion";
import { EstadoReserva } from "@/components/tarjeta-reserva";
import { Alerta } from "@/components/formulario";
import { BotonCancelar } from "../../componentes";

export const metadata: Metadata = { title: "Justificante de reserva", robots: { index: false } };

export function generateStaticParams() {
  return [{ codigo: "LR-00000000" }];
}

async function Justificante({ params, searchParams }: PageProps<"/cuenta/reservas/[codigo]">) {
  const [{ codigo }, sp] = await Promise.all([params, searchParams]);
  await connection();
  const perfil = await perfilActual();
  if (!perfil) redirect(`/acceso?siguiente=/cuenta/reservas/${codigo}`);
  const sb = await clienteServidor();
  const [{ data: r }, club] = await Promise.all([
    sb
      .from("reservas")
      .select("*, pista:pistas(nombre, slug), jugadores:reservas_jugadores(nombre, orden), promocion:promociones(codigo)")
      .eq("codigo", codigo)
      .maybeSingle(),
    obtenerConfiguracion(),
  ]);
  if (!r) notFound();
  const recienCreada = sp.nueva === "1";
  const cancelable = cancelablePorCliente(r, club.horas_minimas_cancelacion);
  const filas = [
    { icono: CalendarDays, etiqueta: "Fecha", valor: formatearFechaLarga(r.inicio) },
    { icono: Clock, etiqueta: "Hora", valor: `${formatearFranja(r.inicio, r.fin)} (${formatearDuracion(minutosEntre(r.inicio, r.fin))})` },
    { icono: MapPin, etiqueta: "Pista", valor: r.pista?.nombre ?? "—" },
    {
      icono: Receipt,
      etiqueta: "Precio",
      valor: `${formatearPrecio(r.precio_centimos)}${r.precio_base_centimos !== r.precio_centimos ? ` (antes ${formatearPrecio(r.precio_base_centimos)}${r.promocion ? `, código ${r.promocion.codigo}` : ""})` : ""} · pago en el club`,
    },
  ];
  const jugadores = [...(r.jugadores ?? [])].sort((a, b) => a.orden - b.orden);

  return (
    <div className="mx-auto max-w-xl">
      <Link href="/cuenta" className="mb-6 inline-flex items-center gap-1.5 text-sm text-texto-2 hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Mi cuenta
      </Link>
      {recienCreada ? (
        <div className="mb-6 animate-entrada"><Alerta tipo="ok">¡Reserva {r.estado === "pendiente" ? "recibida: queda pendiente de confirmar por el club" : "confirmada"}! Guarda este justificante.</Alerta></div>
      ) : null}
      {sp.cancelada === "1" ? (
        <div className="mb-6 animate-entrada"><Alerta tipo="ok">Reserva cancelada. La franja vuelve a estar libre.</Alerta></div>
      ) : null}
      <article className="tarjeta overflow-hidden">
        <header className="flex items-start justify-between gap-4 border-b border-dashed border-borde-fuerte bg-superficie-2 p-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-texto-3 uppercase">Justificante de reserva</p>
            <p className="mt-1 font-display text-4xl font-extrabold tracking-wide">{r.codigo}</p>
          </div>
          <EstadoReserva estado={r.estado} />
        </header>
        <dl className="divide-y divide-borde px-6">
          {filas.map(({ icono: Icono, etiqueta, valor }) => (
            <div key={etiqueta} className="flex gap-4 py-4">
              <Icono className="mt-0.5 size-5 shrink-0 text-lima" aria-hidden="true" />
              <dt className="w-16 shrink-0 text-sm text-texto-3">{etiqueta}</dt>
              <dd className="font-medium first-letter:uppercase">{valor}</dd>
            </div>
          ))}
          {jugadores.length ? (
            <div className="flex gap-4 py-4">
              <Users className="mt-0.5 size-5 shrink-0 text-lima" aria-hidden="true" />
              <dt className="w-16 shrink-0 text-sm text-texto-3">Jugadores</dt>
              <dd>{jugadores.map((j) => j.nombre).join(", ")}</dd>
            </div>
          ) : null}
        </dl>
        <footer className="space-y-3 border-t border-borde p-6 text-sm text-texto-2">
          <p>{club.nombre} · {club.direccion}</p>
          {r.estado === "cancelada" && r.motivo_cancelacion ? <p>Motivo de cancelación: {r.motivo_cancelacion}</p> : null}
          {cancelable ? (
            <BotonCancelar reservaId={r.id} codigo={r.codigo} />
          ) : ["pendiente", "confirmada"].includes(r.estado) ? (
            <p className="text-texto-3">
              {club.horas_minimas_cancelacion === null
                ? "Para cancelar o cambiar esta reserva, contacta con el club."
                : `La cancelación online está disponible hasta ${club.horas_minimas_cancelacion} h antes. Para cambios, contacta con el club.`}
            </p>
          ) : null}
        </footer>
      </article>
    </div>
  );
}

export default function PaginaJustificante(props: PageProps<"/cuenta/reservas/[codigo]">) {
  return (
    <div className="contenedor py-10 md:py-14">
      <Suspense fallback={<div className="tarjeta mx-auto h-96 max-w-xl animate-pulse" aria-label="Cargando reserva" />}>
        <Justificante {...props} />
      </Suspense>
    </div>
  );
}
