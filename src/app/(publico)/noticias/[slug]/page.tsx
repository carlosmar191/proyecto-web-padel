import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { CATEGORIAS, fechaNoticia } from "@/components/tarjeta-noticia";
import { obtenerNoticia, obtenerNoticias, urlImagen } from "@/lib/datos/publico";
import { SITE_URL } from "@/lib/supabase/entorno";

export async function generateStaticParams() {
  const noticias = await obtenerNoticias(30);
  // Cache Components exige al menos un parámetro; sin noticias la ruta responde 404.
  return noticias.length ? noticias.map((n) => ({ slug: n.slug })) : [{ slug: "sin-noticias" }];
}

export async function generateMetadata({ params }: PageProps<"/noticias/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const n = await obtenerNoticia(slug);
  if (!n) return { title: "Noticia no encontrada" };
  const imagen = n.imagen_ruta ? urlImagen("noticias", n.imagen_ruta) : undefined;
  return {
    title: n.titulo,
    description: n.resumen ?? n.contenido.slice(0, 160),
    alternates: { canonical: `/noticias/${n.slug}` },
    openGraph: { type: "article", title: n.titulo, description: n.resumen ?? undefined, publishedTime: n.publicada_en ?? undefined, images: imagen ? [imagen] : undefined },
  };
}

async function Contenido({ params }: PageProps<"/noticias/[slug]">) {
  const { slug } = await params;
  const n = await obtenerNoticia(slug);
  if (!n) notFound();
  const parrafos = n.contenido.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const ld = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: n.titulo,
    datePublished: n.publicada_en,
    dateModified: n.actualizado_en,
    image: n.imagen_ruta ? [urlImagen("noticias", n.imagen_ruta)] : undefined,
    mainEntityOfPage: `${SITE_URL}/noticias/${n.slug}`,
  };
  return (
    <article className="contenedor max-w-3xl pt-8 md:pt-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Link href="/noticias" className="mb-8 inline-flex items-center gap-1.5 text-sm text-texto-2 hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Todas las noticias
      </Link>
      <p className="text-sm font-semibold tracking-wide text-lima uppercase">
        {CATEGORIAS[n.categoria]} · <time dateTime={n.publicada_en ?? undefined} className="text-texto-3">{fechaNoticia(n.publicada_en)}</time>
      </p>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,7vw,4.5rem)] leading-[0.95] font-extrabold uppercase">{n.titulo}</h1>
      {n.resumen ? <p className="mt-5 text-lg text-texto-2">{n.resumen}</p> : null}
      {n.imagen_ruta ? (
        <div className="tarjeta relative mt-8 aspect-[16/9] overflow-hidden">
          <Image src={urlImagen("noticias", n.imagen_ruta)} alt="" fill priority sizes="(min-width: 768px) 48rem, 100vw" className="object-cover" />
        </div>
      ) : null}
      <div className="mt-8 space-y-5 text-base leading-relaxed text-texto-2">
        {parrafos.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
      </div>
    </article>
  );
}

export default function PaginaNoticia(props: PageProps<"/noticias/[slug]">) {
  return (
    <Suspense fallback={<div className="contenedor max-w-3xl pt-12"><div className="tarjeta h-96 animate-pulse" /></div>}>
      <Contenido {...props} />
    </Suspense>
  );
}
