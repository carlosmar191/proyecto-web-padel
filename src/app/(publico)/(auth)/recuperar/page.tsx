"use client";

import Link from "next/link";
import { useActionState } from "react";
import { solicitarRecuperacion, type EstadoFormulario } from "../acciones";
import { Alerta, BotonEnviar, Campo, TarjetaAuth, a11y } from "@/components/formulario";

export default function PaginaRecuperar() {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(solicitarRecuperacion, {});
  const e = estado.errores ?? {};
  return (
    <TarjetaAuth titulo="Recuperar contraseña" subtitulo="Te enviaremos un enlace para crear una nueva.">
      {estado.ok ? (
        <Alerta tipo="ok">{estado.mensaje}</Alerta>
      ) : (
        <form action={accion} className="space-y-5" noValidate>
          <Campo id="email" etiqueta="Correo electrónico" error={e.email}>
            <input {...a11y("email", e.email)} type="email" autoComplete="email" required defaultValue={estado.valores?.email} className="campo" />
          </Campo>
          <BotonEnviar enviando={enviando} textoEnviando="Enviando…">Enviar enlace</BotonEnviar>
        </form>
      )}
      <p className="mt-5 text-center text-sm"><Link href="/acceso" className="text-texto-2 underline hover:text-texto">Volver a entrar</Link></p>
    </TarjetaAuth>
  );
}
