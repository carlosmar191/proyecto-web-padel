"use client";

import { useActionState } from "react";
import { restablecerContrasena, type EstadoFormulario } from "../acciones";
import { Alerta, BotonEnviar, Campo, TarjetaAuth, a11y } from "@/components/formulario";

export default function PaginaRestablecer() {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(restablecerContrasena, {});
  const e = estado.errores ?? {};
  return (
    <TarjetaAuth titulo="Nueva contraseña">
      <form action={accion} className="space-y-5" noValidate>
        <Campo id="contrasena" etiqueta="Contraseña nueva" error={e.contrasena} ayuda="Mínimo 8 caracteres.">
          <input {...a11y("contrasena", e.contrasena)} type="password" autoComplete="new-password" required className="campo" />
        </Campo>
        <Campo id="repetir" etiqueta="Repite la contraseña" error={e.repetir}>
          <input {...a11y("repetir", e.repetir)} type="password" autoComplete="new-password" required className="campo" />
        </Campo>
        {estado.mensaje ? <Alerta>{estado.mensaje}</Alerta> : null}
        <BotonEnviar enviando={enviando} textoEnviando="Guardando…">Guardar contraseña</BotonEnviar>
      </form>
    </TarjetaAuth>
  );
}
