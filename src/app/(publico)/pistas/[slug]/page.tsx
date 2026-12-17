import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { GraficoPista } from "@/components/grafico-pista";
import { EstadoPista } from "@/components/tarjeta-pista";
import { obtenerPista, obtenerPistas, urlImagen } from "@/lib/datos/publico";

export async function generateStaticParams() {
  const pistas = await obtenerPistas();
  // Cache Components exige al menos un parámetro; sin pistas la ruta responde 404.
  return pistas.length ? pistas.map((p) => ({ slug: p.slug })) : [{ slug: "pista-1" }];
}

export async function generateMetadata({ params }: PageProps<"/pistas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const pista = await obtenerPista(slug);
  if (!pista) return { title: "Pista no encontrada" };
  return {
    title: `${pista.nombre} · Reserva de pádel en La Roda`,
    description: pista.descripcion?.replace("[DEMO] ", "") ?? `Reserva la ${pista.nombre} de Club Pádel La Roda.`,
    alternates: { canonical: `/pistas/${pista.slug}` },
  };
}

async function ContenidoPaginaPista({ params }: PageProps<"/pistas/[slug]">) {
  const { slug } = await params;
  const pista = await obtenerPista(slug);
  if (!pista) notFound();

  return (
    <article className="contenedor pt-8 md:pt-12">
      <Link href="/pistas" className="mb-8 inline-flex items-center gap-1.5 text-sm text-texto-2 hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Todas las pistas
      </Link>
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-3">
          <div className="tarjeta relative aspect-[16/10] overflow-hidden">
            {pista.fotos[0] ? (
              <Image
                src={urlImagen("pistas", pista.fotos[0].ruta)}
                alt={pista.fotos[0].texto_alternativo || pista.nombre}
                fill
                priority
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
              />
            ) : (
              <GraficoPista numero={pista.numero} className="size-full" />
            )}
          </div>
          {pista.fotos.length > 1 ? (
            <ul className="grid grid-cols-4 gap-3">
              {pista.fotos.slice(1, 5).map((f) => (
                <li key={f.id} className="tarjeta relative aspect-square overflow-hidden">
                  <Image src={urlImagen("pistas", f.ruta)} alt={f.texto_alternativo || pista.nombre} fill sizes="15vw" className="object-cover" />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="animate-entrada">
          <EstadoPista estado={pista.estado} />
          <h1 className="mt-4 font-display text-6xl leading-none font-extrabold uppercase">{pista.nombre}</h1>
          {pista.descripcion ? <p className="mt-5 text-lg text-texto-2">{pista.descripcion}</p> : null}
          {pista.estado === "mantenimiento" && pista.motivo_estado ? (
            <p className="mt-4 rounded-xl border border-aviso/30 bg-aviso/10 p-4 text-sm text-aviso">{pista.motivo_estado}</p>
          ) : null}
          {pista.caracteristicas.length ? (
            <ul className="mt-8 space-y-3">
              {pista.caracteristicas.map((c) => (
                <li key={c} className="flex items-center gap-3">
                  <span className="grid size-6 place-items-center rounded-full bg-lima/15 text-lima">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          ) : null}
          {pista.estado === "activa" ? (
            <Link href={`/reservar?pista=${pista.slug}`} className="boton boton-primario mt-10 w-full sm:w-auto">
              Reservar esta pista <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default function PaginaPista(props: PageProps<"/pistas/[slug]">) {
  return (
    <Suspense fallback={<div className="contenedor pt-12"><div className="tarjeta h-96 animate-pulse" /></div>}>
      <ContenidoPaginaPista {...props} />
    </Suspense>
  );
}
