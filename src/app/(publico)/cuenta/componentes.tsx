"use client";

import { useActionState, useState } from "react";
import { actualizarPerfil, cancelarReserva, type EstadoAccion } from "./acciones";
import { Alerta, BotonEnviar, Campo, a11y } from "@/components/formulario";

export function FormularioPerfil({ perfil }: {
  perfil: { nombre: string; apellidos: string; telefono: string | null; email: string; acepta_comunicaciones: boolean };
}) {
  const [estado, accion, enviando] = useActionState<EstadoAccion, FormData>(actualizarPerfil, {});
  const e = estado.errores ?? {};
  return (
    <form action={accion} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="nombre" etiqueta="Nombre" error={e.nombre}>
          <input {...a11y("nombre", e.nombre)} defaultValue={perfil.nombre} autoComplete="given-name" className="campo" />
        </Campo>
        <Campo id="apellidos" etiqueta="Apellidos" error={e.apellidos}>
          <input {...a11y("apellidos", e.apellidos)} defaultValue={perfil.apellidos} autoComplete="family-name" className="campo" />
        </Campo>
      </div>
      <Campo id="telefono" etiqueta="Teléfono" error={e.telefono}>
        <input {...a11y("telefono", e.telefono)} type="tel" defaultValue={perfil.telefono ?? ""} autoComplete="tel" className="campo" />
      </Campo>
      <Campo id="email-ro" etiqueta="Correo electrónico">
        <input id="email-ro" value={perfil.email} readOnly className="campo opacity-60" />
      </Campo>
      <label className="flex items-start gap-3 text-sm text-texto-2">
        <input type="checkbox" name="comunicaciones" defaultChecked={perfil.acepta_comunicaciones} className="mt-0.5 size-5 accent-lima" />
        Quiero recibir novedades del club.
      </label>
      {estado.mensaje ? <Alerta tipo={estado.ok ? "ok" : "error"}>{estado.mensaje}</Alerta> : null}
      <BotonEnviar enviando={enviando} textoEnviando="Guardando…" className="sm:w-auto">Guardar cambios</BotonEnviar>
    </form>
  );
}

/** Cancelación con confirmación explícita (acción destructiva). */
export function BotonCancelar({ reservaId, codigo }: { reservaId: string; codigo: string }) {
  const [confirmando, setConfirmando] = useState(false);
  const [estado, accion, enviando] = useActionState<EstadoAccion, FormData>(cancelarReserva, {});
  if (estado.ok) return <Alerta tipo="ok">{estado.mensaje}</Alerta>;
  return (
    <div className="space-y-3">
      {estado.mensaje ? <Alerta>{estado.mensaje}</Alerta> : null}
      {confirmando ? (
        <form action={accion} className="flex flex-col gap-2 rounded-xl border border-peligro/30 bg-peligro/5 p-3 sm:flex-row sm:items-center">
          <input type="hidden" name="reserva" value={reservaId} />
          <input type="hidden" name="codigo" value={codigo} />
          <p className="flex-1 text-sm">¿Seguro que quieres cancelar esta reserva?</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setConfirmando(false)} className="boton boton-secundario min-h-10 flex-1">No</button>
            <button type="submit" disabled={enviando} className="boton min-h-10 flex-1 bg-peligro text-fondo">
              {enviando ? "Cancelando…" : "Sí, cancelar"}
            </button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setConfirmando(true)} className="boton boton-secundario min-h-10 text-peligro">
          Cancelar reserva
        </button>
      )}
    </div>
  );
}
