import type { Metadata } from "next";
import { CabeceraPagina } from "@/components/cabecera-pagina";
import { TarjetaNoticia } from "@/components/tarjeta-noticia";
import { obtenerNoticias } from "@/lib/datos/publico";

export const metadata: Metadata = {
  title: "Noticias, torneos y eventos",
  description: "Novedades de Club Pádel La Roda: torneos, eventos, avisos y cambios de horario.",
  alternates: { canonical: "/noticias" },
};

export default async function PaginaNoticias() {
  const noticias = await obtenerNoticias(30);
  return (
    <>
      <CabeceraPagina etiqueta="Novedades" titulo="Noticias">
        Torneos, eventos y avisos del club.
      </CabeceraPagina>
      <section className="contenedor pt-12">
        {noticias.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {noticias.map((n) => <TarjetaNoticia key={n.id} noticia={n} nivel="h2" />)}
          </div>
        ) : (
          <p className="tarjeta p-8 text-center text-texto-2">El club todavía no ha publicado noticias.</p>
        )}
      </section>
    </>
  );
}
