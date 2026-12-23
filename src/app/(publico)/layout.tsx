import { Suspense, ViewTransition } from "react";
import { Cabecera, CabeceraSimple } from "@/components/cabecera";
import { Pie } from "@/components/pie";
import { BotonWhatsapp } from "@/components/boton-whatsapp";
import { AvisoDemo, AvisoSinConexion } from "@/components/aviso-demo";
import { obtenerConfiguracion } from "@/lib/datos/publico";

export default async function LayoutPublico({ children }: { children: React.ReactNode }) {
  const club = await obtenerConfiguracion();
  return (
    <>
      {club.modo_demo ? <AvisoDemo /> : null}
      {!club.conectado ? <AvisoSinConexion /> : null}
      <Suspense fallback={<CabeceraSimple />}>
        <Cabecera />
      </Suspense>
      <main id="contenido" className="flex-1">
        <ViewTransition name="contenido">{children}</ViewTransition>
      </main>
      <Pie club={club} />
      {club.whatsapp ? <BotonWhatsapp numero={club.whatsapp} /> : null}
    </>
  );
}
