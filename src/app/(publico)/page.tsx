import Link from "next/link";
import { ArrowRight, CalendarCheck2, Smartphone, Receipt, History, MapPin, Phone, Navigation } from "lucide-react";
import { GraficoPista } from "@/components/grafico-pista";
import { TarjetaPista } from "@/components/tarjeta-pista";
import { Pendiente } from "@/components/pendiente";
import { ResumenHorario } from "@/components/resumen-horario";
import { ListaTarifas } from "@/components/lista-tarifas";
import { DatosEstructurados } from "@/components/datos-estructurados";
import { enlaceTelefono } from "@/lib/formato";
import { TarjetaNoticia } from "@/components/tarjeta-noticia";
import { obtenerConfiguracion, obtenerHorarios, obtenerNoticias, obtenerPistas, obtenerTarifas } from "@/lib/datos/publico";

const VENTAJAS = [
  { icono: CalendarCheck2, titulo: "Disponibilidad real", texto: "Ves al momento qué pistas y horas quedan libres." },
  { icono: Smartphone, titulo: "Desde el móvil", texto: "Reserva en un minuto, estés donde estés." },
  { icono: Receipt, titulo: "Precio claro", texto: "Conoces el importe exacto antes de confirmar." },
  { icono: History, titulo: "Tus reservas", texto: "Consulta tu historial y próximas partidas." },
];

export default async function Inicio() {
  const [club, pistas, horarios, tarifas, noticias] = await Promise.all([
    obtenerConfiguracion(),
    obtenerPistas(),
    obtenerHorarios(),
    obtenerTarifas(),
    obtenerNoticias(3),
  ]);
  const pistasActivas = pistas.filter((p) => p.estado === "activa").length;

  return (
    <>
      <DatosEstructurados club={club} />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-lima/10 blur-[120px]" />
          <div className="grano" />
        </div>
        <div className="contenedor relative grid items-center gap-12 pt-10 pb-16 md:pt-16 lg:grid-cols-[1.1fr_1fr] lg:pb-24">
          <div className="animate-entrada">
            <p className="etiqueta mb-5">
              <span className="size-1.5 animate-pulso rounded-full bg-lima" aria-hidden="true" />
              La Roda · Albacete
            </p>
            <h1 className="font-display text-[clamp(3.4rem,11vw,7.5rem)] leading-[0.86] font-extrabold uppercase">
              Tu pista
              <br />
              <span className="text-lima">te espera.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-texto-2">
              {club.eslogan ??
                "Reserva tu pista de pádel en La Roda en pocos pasos: elige día y hora, consulta el precio y juega."}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/reservar" className="boton boton-primario">
                Reservar pista <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="#club" className="boton boton-secundario">
                Conoce el club
              </Link>
            </div>
          </div>

          <div className="relative animate-entrada [animation-delay:120ms]">
            <div className="tarjeta relative overflow-hidden p-2">
              <GraficoPista className="w-full rounded-[0.9rem]" />
              <div className="absolute right-5 bottom-5 left-5 flex flex-wrap gap-2">
                {pistasActivas > 0 ? (
                  <span className="rounded-full border border-borde-fuerte bg-fondo/80 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                    {pistasActivas} {pistasActivas === 1 ? "pista operativa" : "pistas operativas"}
                  </span>
                ) : null}
                <span className="rounded-full border border-borde-fuerte bg-fondo/80 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                  Pol. El Salvador
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VENTAJAS */}
      <section aria-labelledby="titulo-ventajas" className="border-y border-borde bg-superficie/50">
        <h2 id="titulo-ventajas" className="sr-only">Ventajas de reservar online</h2>
        <ul className="contenedor grid grid-cols-2 gap-px py-2 lg:grid-cols-4">
          {VENTAJAS.map(({ icono: Icono, titulo, texto }) => (
            <li key={titulo} className="flex flex-col gap-2 px-2 py-6 sm:px-5">
              <Icono className="size-6 text-lima" aria-hidden="true" />
              <h3 className="text-lg font-bold uppercase">{titulo}</h3>
              <p className="text-sm text-texto-2">{texto}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* EL CLUB / PISTAS */}
      <section id="club" aria-labelledby="titulo-club" className="contenedor pt-20 md:pt-28">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="etiqueta mb-3">Instalaciones</p>
            <h2 id="titulo-club" className="titulo-seccion">Nuestras pistas</h2>
          </div>
          {club.descripcion ? <p className="max-w-md text-texto-2">{club.descripcion}</p> : null}
        </div>
        {pistas.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pistas.map((p) => (
              <TarjetaPista key={p.id} pista={p} />
            ))}
          </div>
        ) : (
          <Pendiente titulo="Pistas pendientes de publicar">
            El club publicará aquí sus pistas, con fotos y características.
          </Pendiente>
        )}
      </section>

      {/* HORARIO Y TARIFAS */}
      <section aria-labelledby="titulo-horario" className="contenedor grid gap-5 pt-20 md:pt-28 lg:grid-cols-2">
        <div className="tarjeta p-6 sm:p-8">
          <p className="etiqueta mb-3">Horario</p>
          <h2 id="titulo-horario" className="mb-6 text-3xl font-extrabold uppercase">Cuándo jugar</h2>
          {horarios.semanal.length ? (
            <ResumenHorario semanal={horarios.semanal} />
          ) : (
            <p className="text-texto-2">Horario pendiente de confirmar por el club.</p>
          )}
          <Link href="/horarios" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-lima hover:underline">
            Ver horario completo <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="tarjeta p-6 sm:p-8">
          <p className="etiqueta mb-3">Tarifas</p>
          <h2 className="mb-6 text-3xl font-extrabold uppercase">Precios</h2>
          {tarifas.length ? (
            <ListaTarifas tarifas={tarifas.slice(0, 4)} />
          ) : (
            <p className="text-texto-2">Tarifas pendientes de confirmar por el club.</p>
          )}
          <Link href="/precios" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-lima hover:underline">
            Ver todas las tarifas <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* NOVEDADES: solo si el club ha publicado algo */}
      {noticias.length ? (
        <section aria-labelledby="titulo-noticias" className="contenedor pt-20 md:pt-28">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="etiqueta mb-3">Novedades</p>
              <h2 id="titulo-noticias" className="titulo-seccion">Noticias del club</h2>
            </div>
            <Link href="/noticias" className="hidden items-center gap-1.5 text-sm font-semibold text-lima hover:underline sm:inline-flex">
              Ver todas <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {noticias.map((n) => <TarjetaNoticia key={n.id} noticia={n} />)}
          </div>
          <Link href="/noticias" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-lima sm:hidden">
            Ver todas las noticias <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      ) : null}

      {/* UBICACIÓN */}
      <section aria-labelledby="titulo-ubicacion" className="contenedor pt-20 md:pt-28">
        <div className="tarjeta relative overflow-hidden">
          <div className="pointer-events-none absolute -right-24 -bottom-24 size-80 rounded-full bg-lima/10 blur-3xl" aria-hidden="true" />
          <div className="relative grid gap-8 p-6 sm:p-10 md:grid-cols-[1.3fr_1fr] md:items-end">
            <div>
              <p className="etiqueta mb-3">Ubicación</p>
              <h2 id="titulo-ubicacion" className="titulo-seccion mb-5">Cómo llegar</h2>
              <p className="flex max-w-lg gap-3 text-lg text-texto-2">
                <MapPin className="mt-1 size-5 shrink-0 text-lima" aria-hidden="true" />
                {club.direccion}
              </p>
              {club.indicaciones ? <p className="mt-4 max-w-lg text-texto-2">{club.indicaciones}</p> : null}
            </div>
            <div className="flex flex-col gap-3">
              {club.google_maps_url ? (
                <a href={club.google_maps_url} target="_blank" rel="noopener noreferrer" className="boton boton-primario">
                  <Navigation className="size-4" aria-hidden="true" /> Abrir en Google Maps
                </a>
              ) : null}
              {club.telefono ? (
                <a href={enlaceTelefono(club.telefono)} className="boton boton-secundario">
                  <Phone className="size-4" aria-hidden="true" /> Llamar al {club.telefono}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="contenedor pt-20 md:pt-28">
        <div className="relative overflow-hidden rounded-[var(--radius-tarjeta)] bg-lima px-6 py-12 text-fondo sm:px-12 sm:py-16">
          <div className="absolute inset-0 opacity-[0.07] [background:repeating-linear-gradient(135deg,#000_0_2px,transparent_2px_18px)]" aria-hidden="true" />
          <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <h2 className="font-display text-[clamp(2.4rem,7vw,4.5rem)] leading-[0.9] font-extrabold uppercase">
              ¿Jugamos
              <br />
              esta semana?
            </h2>
            <Link href="/reservar" className="boton bg-fondo text-texto hover:bg-superficie-2">
              Ver disponibilidad <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
