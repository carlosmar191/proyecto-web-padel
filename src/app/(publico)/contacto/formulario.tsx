"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle2, LoaderCircle, Send } from "lucide-react";
import { enviarContacto, type EstadoContacto } from "./acciones";

const inicial: EstadoContacto = { ok: false };

function Campo({
  id, etiqueta, error, children,
}: { id: string; etiqueta: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">{etiqueta}</label>
      {children}
      {error ? <p id={`${id}-error`} className="text-sm text-peligro">{error}</p> : null}
    </div>
  );
}

export function FormularioContacto() {
  const [estado, accion, enviando] = useActionState(enviarContacto, inicial);

  if (estado.ok) {
    return (
      <div role="status" className="tarjeta flex flex-col items-start gap-3 p-8">
        <CheckCircle2 className="size-9 text-lima" aria-hidden="true" />
        <p className="text-xl font-bold">{estado.mensaje}</p>
      </div>
    );
  }

  const e = estado.errores ?? {};
  const v = estado.valores ?? {};
  return (
    <form action={accion} className="tarjeta space-y-5 p-6 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="nombre" etiqueta="Nombre" error={e.nombre}>
          <input id="nombre" name="nombre" autoComplete="name" required defaultValue={v.nombre}
            className="campo" aria-invalid={!!e.nombre} aria-describedby={e.nombre ? "nombre-error" : undefined} />
        </Campo>
        <Campo id="telefono" etiqueta="Teléfono (opcional)" error={e.telefono}>
          <input id="telefono" name="telefono" type="tel" autoComplete="tel" inputMode="tel" defaultValue={v.telefono}
            className="campo" aria-invalid={!!e.telefono} aria-describedby={e.telefono ? "telefono-error" : undefined} />
        </Campo>
      </div>
      <Campo id="email" etiqueta="Correo electrónico" error={e.email}>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={v.email}
          className="campo" aria-invalid={!!e.email} aria-describedby={e.email ? "email-error" : undefined} />
      </Campo>
      <Campo id="mensaje" etiqueta="Mensaje" error={e.mensaje}>
        <textarea id="mensaje" name="mensaje" rows={5} required defaultValue={v.mensaje}
          className="campo resize-y" aria-invalid={!!e.mensaje} aria-describedby={e.mensaje ? "mensaje-error" : undefined} />
      </Campo>
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="web">No rellenar</label>
        <input id="web" name="web" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="space-y-1.5">
        <label className="flex items-start gap-3 text-sm text-texto-2">
          <input type="checkbox" name="privacidad" className="mt-0.5 size-5 accent-lima" aria-invalid={!!e.privacidad} />
          <span>
            He leído y acepto la <Link href="/legal/privacidad" className="text-texto underline">política de privacidad</Link>.
          </span>
        </label>
        {e.privacidad ? <p className="text-sm text-peligro">{e.privacidad}</p> : null}
      </div>
      {estado.mensaje ? <p role="alert" className="rounded-xl border border-peligro/30 bg-peligro/10 p-3 text-sm text-peligro">{estado.mensaje}</p> : null}
      <button type="submit" className="boton boton-primario w-full sm:w-auto" disabled={enviando}>
        {enviando ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
        {enviando ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}
