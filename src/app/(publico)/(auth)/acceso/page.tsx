import type { Metadata } from "next";
import { Suspense } from "react";
import { TarjetaAuth } from "@/components/formulario";
import { FormularioAcceso } from "./formulario";

export const metadata: Metadata = { title: "Iniciar sesión", robots: { index: false } };

export default function PaginaAcceso() {
  return (
    <TarjetaAuth titulo="Entrar" subtitulo="Accede a tu cuenta para reservar y gestionar tus reservas.">
      <Suspense>
        <FormularioAcceso />
      </Suspense>
    </TarjetaAuth>
  );
}
