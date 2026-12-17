import type { Metadata } from "next";
import { CabeceraPagina } from "@/components/cabecera-pagina";
import { TarjetaPista } from "@/components/tarjeta-pista";
import { Pendiente } from "@/components/pendiente";
import { obtenerPistas } from "@/lib/datos/publico";

export const metadata: Metadata = {
  title: "Pistas de pádel en La Roda",
  description: "Conoce las pistas de pádel de Club Pádel La Roda, su estado y disponibilidad para reservar online.",
  alternates: { canonical: "/pistas" },
};

export default async function PaginaPistas() {
  const pistas = await obtenerPistas();
  return (
    <>
      <CabeceraPagina etiqueta="Instalaciones" titulo="Pistas">
        Elige tu pista, consulta su estado y reserva directamente.
      </CabeceraPagina>
      <section className="contenedor pt-12">
        {pistas.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pistas.map((p) => (
              <TarjetaPista key={p.id} pista={p} nivel="h2" />
            ))}
          </div>
        ) : (
          <Pendiente titulo="Pistas pendientes de publicar">El club publicará aquí sus pistas.</Pendiente>
        )}
      </section>
    </>
  );
}
