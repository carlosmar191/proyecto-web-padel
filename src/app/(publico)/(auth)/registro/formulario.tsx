"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";
import { registrarse, type EstadoFormulario } from "../acciones";
import { Alerta, BotonEnviar, Campo, a11y } from "@/components/formulario";

export function FormularioRegistro() {
  const siguiente = useSearchParams().get("siguiente") ?? "/cuenta";
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(registrarse, {});
  if (estado.ok) {
    return (
      <div role="status" className="space-y-3">
        <MailCheck className="size-9 text-lima" aria-hidden="true" />
        <p className="text-lg font-semibold">{estado.mensaje}</p>
      </div>
    );
  }
  const e = estado.errores ?? {};
  const v = estado.valores ?? {};
  return (
    <form action={accion} className="space-y-5" noValidate>
      <input type="hidden" name="siguiente" value={siguiente} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="nombre" etiqueta="Nombre" error={e.nombre}>
          <input {...a11y("nombre", e.nombre)} autoComplete="given-name" required defaultValue={v.nombre} className="campo" />
        </Campo>
        <Campo id="apellidos" etiqueta="Apellidos" error={e.apellidos}>
          <input {...a11y("apellidos", e.apellidos)} autoComplete="family-name" required defaultValue={v.apellidos} className="campo" />
        </Campo>
      </div>
      <Campo id="telefono" etiqueta="Teléfono" error={e.telefono} ayuda="Para avisarte si hay algún cambio en tu reserva.">
        <input {...a11y("telefono", e.telefono)} type="tel" inputMode="tel" autoComplete="tel" required defaultValue={v.telefono} className="campo" />
      </Campo>
      <Campo id="email" etiqueta="Correo electrónico" error={e.email}>
        <input {...a11y("email", e.email)} type="email" autoComplete="email" required defaultValue={v.email} className="campo" />
      </Campo>
      <Campo id="contrasena" etiqueta="Contraseña" error={e.contrasena} ayuda="Mínimo 8 caracteres.">
        <input {...a11y("contrasena", e.contrasena)} type="password" autoComplete="new-password" required minLength={8} className="campo" />
      </Campo>
      <div className="space-y-3 text-sm text-texto-2">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="privacidad" className="mt-0.5 size-5 accent-lima" aria-invalid={Boolean(e.privacidad)} />
          <span>Acepto la <Link href="/legal/privacidad" className="text-texto underline">política de privacidad</Link> y las <Link href="/legal/condiciones-reserva" className="text-texto underline">condiciones de reserva</Link>.</span>
        </label>
        {e.privacidad ? <p className="text-sm text-peligro">{e.privacidad}</p> : null}
        <label className="flex items-start gap-3">
          <input type="checkbox" name="comunicaciones" className="mt-0.5 size-5 accent-lima" />
          <span>Quiero recibir novedades del club (opcional).</span>
        </label>
      </div>
      {estado.mensaje ? <Alerta>{estado.mensaje}</Alerta> : null}
      <BotonEnviar enviando={enviando} textoEnviando="Creando cuenta…">Crear cuenta</BotonEnviar>
      <p className="text-center text-sm text-texto-2">
        ¿Ya tienes cuenta?{" "}
        <Link href={`/acceso?siguiente=${encodeURIComponent(siguiente)}`} className="font-semibold text-lima hover:underline">Entra</Link>
      </p>
    </form>
  );
}
