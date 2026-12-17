import { Cabecera } from "@/components/cabecera";
import { Pie } from "@/components/pie";
import { AvisoDemo, AvisoSinConexion } from "@/components/aviso-demo";
import { obtenerConfiguracion } from "@/lib/datos/publico";

export default async function LayoutPublico({ children }: { children: React.ReactNode }) {
  const club = await obtenerConfiguracion();
  return (
    <>
      {club.modo_demo ? <AvisoDemo /> : null}
      {!club.conectado ? <AvisoSinConexion /> : null}
      <Cabecera />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <Pie club={club} />
    </>
  );
}
