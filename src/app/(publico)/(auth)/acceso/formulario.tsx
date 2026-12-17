"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { iniciarSesion, type EstadoFormulario } from "../acciones";
import { Alerta, BotonEnviar, Campo, a11y } from "@/components/formulario";

const AVISOS: Record<string, string> = {
  enlace: "El enlace no es válido o ha caducado. Inténtalo de nuevo.",
  reservar: "Inicia sesión o crea una cuenta para confirmar tu reserva.",
};

export function FormularioAcceso() {
  const sp = useSearchParams();
  const siguiente = sp.get("siguiente") ?? "/cuenta";
  const aviso = AVISOS[sp.get("aviso") ?? ""];
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(iniciarSesion, {});
  const e = estado.errores ?? {};
  return (
    <form action={accion} className="space-y-5" noValidate>
      {aviso ? <Alerta tipo="info">{aviso}</Alerta> : null}
      <input type="hidden" name="siguiente" value={siguiente} />
      <Campo id="email" etiqueta="Correo electrónico" error={e.email}>
        <input {...a11y("email", e.email)} type="email" autoComplete="email" required defaultValue={estado.valores?.email} className="campo" />
      </Campo>
      <Campo id="contrasena" etiqueta="Contraseña" error={e.contrasena}>
        <input {...a11y("contrasena", e.contrasena)} type="password" autoComplete="current-password" required className="campo" />
      </Campo>
      <div className="text-right text-sm">
        <Link href="/recuperar" className="text-texto-2 underline hover:text-texto">¿Has olvidado la contraseña?</Link>
      </div>
      {estado.mensaje ? <Alerta>{estado.mensaje}</Alerta> : null}
      <BotonEnviar enviando={enviando} textoEnviando="Entrando…">Entrar</BotonEnviar>
      <p className="text-center text-sm text-texto-2">
        ¿No tienes cuenta?{" "}
        <Link href={`/registro?siguiente=${encodeURIComponent(siguiente)}`} className="font-semibold text-lima hover:underline">Regístrate</Link>
      </p>
    </form>
  );
}
