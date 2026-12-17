import type { Metadata } from "next";
import Link from "next/link";
import { CabeceraPagina } from "@/components/cabecera-pagina";
import { ListaTarifas } from "@/components/lista-tarifas";
import { Pendiente } from "@/components/pendiente";
import { enlaceTelefono } from "@/lib/formato";
import { obtenerConfiguracion, obtenerPistas, obtenerTarifas } from "@/lib/datos/publico";

export const metadata: Metadata = {
  title: "Precios y tarifas de pádel en La Roda",
  description: "Tarifas vigentes para alquilar pista de pádel en Club Pádel La Roda.",
  alternates: { canonical: "/precios" },
};

export default async function PaginaPrecios() {
  const [tarifas, pistas, club] = await Promise.all([obtenerTarifas(), obtenerPistas(), obtenerConfiguracion()]);
  const nombres = Object.fromEntries(pistas.map((p) => [p.id, p.nombre]));
  return (
    <>
      <CabeceraPagina etiqueta="Tarifas" titulo="Precios">
        El precio exacto de cada reserva se calcula al elegir pista, día, hora y duración, antes de confirmar.
      </CabeceraPagina>
      <section className="contenedor max-w-3xl pt-12">
        {tarifas.length ? (
          <div className="tarjeta p-6 sm:p-8">
            <ListaTarifas tarifas={tarifas} nombresPistas={nombres} />
          </div>
        ) : (
          <Pendiente titulo="Tarifas pendientes de confirmar">
            <p>
              El club aún no ha publicado sus tarifas.
              {club.telefono ? (
                <>
                  {" "}Puedes consultarlas llamando al <a className="text-lima underline" href={enlaceTelefono(club.telefono)}>{club.telefono}</a>.
                </>
              ) : null}
            </p>
          </Pendiente>
        )}
        <p className="mt-6 text-sm text-texto-3">
          Consulta las <Link href="/legal/condiciones-reserva" className="underline hover:text-texto">condiciones de reserva</Link>.
        </p>
      </section>
    </>
  );
}
