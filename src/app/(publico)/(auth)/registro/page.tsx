import type { Metadata } from "next";
import { Suspense } from "react";
import { TarjetaAuth } from "@/components/formulario";
import { FormularioRegistro } from "./formulario";

export const metadata: Metadata = { title: "Crear cuenta", robots: { index: false } };

export default function PaginaRegistro() {
  return (
    <TarjetaAuth titulo="Crear cuenta" subtitulo="Solo te lo pediremos una vez.">
      <Suspense>
        <FormularioRegistro />
      </Suspense>
    </TarjetaAuth>
  );
}
