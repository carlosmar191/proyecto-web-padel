import Image from "next/image";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import { urlImagen, type Noticia } from "@/lib/datos/publico";

export const CATEGORIAS: Record<string, string> = {
  noticia: "Noticia", torneo: "Torneo", evento: "Evento", promocion: "Promoción", anuncio: "Anuncio", horario: "Horario",
};

const fecha = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });
export const fechaNoticia = (iso: string | null) => (iso ? fecha.format(new Date(iso)) : "");

export function TarjetaNoticia({ noticia, nivel = "h3" }: { noticia: Noticia; nivel?: "h2" | "h3" }) {
  const Titulo = nivel;
  return (
    <article className="tarjeta group relative flex flex-col overflow-hidden transition-colors hover:border-borde-fuerte">
      <div className="relative aspect-[16/9] bg-superficie-2">
        {noticia.imagen_ruta ? (
          <Image src={urlImagen("noticias", noticia.imagen_ruta)} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="grid h-full place-items-center text-texto-3"><Newspaper className="size-10" aria-hidden="true" /></div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold tracking-wide text-lima uppercase">
          {CATEGORIAS[noticia.categoria]} · <time dateTime={noticia.publicada_en ?? undefined} className="text-texto-3">{fechaNoticia(noticia.publicada_en)}</time>
        </p>
        <Titulo className="mt-2 text-lg leading-snug font-bold">
          <Link href={`/noticias/${noticia.slug}`} className="after:absolute after:inset-0">{noticia.titulo}</Link>
        </Titulo>
        {noticia.resumen ? <p className="mt-2 line-clamp-3 text-sm text-texto-2">{noticia.resumen}</p> : null}
      </div>
    </article>
  );
}
