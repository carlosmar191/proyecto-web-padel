"use client";

import { useActionState } from "react";
import { actualizarCobroYNotas, cambiarEstado, crearBloqueo, crearReservaManual, type EstadoAdmin } from "./acciones-reservas";
import { Alerta, BotonEnviar, Campo, a11y } from "@/components/formulario";

const TRANSICIONES: Record<string, { estado: string; texto: string; peligro?: boolean }[]> = {
  pendiente: [{ estado: "confirmada", texto: "Confirmar" }, { estado: "cancelada", texto: "Cancelar", peligro: true }],
  confirmada: [
    { estado: "completada", texto: "Marcar jugada" },
    { estado: "no_presentada", texto: "No se presentó" },
    { estado: "cancelada", texto: "Cancelar", peligro: true },
  ],
  completada: [{ estado: "confirmada", texto: "Volver a confirmada" }],
  no_presentada: [{ estado: "confirmada", texto: "Volver a confirmada" }],
  cancelada: [{ estado: "confirmada", texto: "Reactivar (si la franja sigue libre)" }],
};

export function AccionesEstado({ id, estado }: { id: string; estado: string }) {
  const [res, accion, enviando] = useActionState<EstadoAdmin, FormData>(cambiarEstado, {});
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(TRANSICIONES[estado] ?? []).map((t) => (
          <form key={t.estado} action={accion} onSubmit={(e) => { if (t.peligro && !confirm("¿Seguro que quieres cancelar esta reserva?")) e.preventDefault(); }}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="estado" value={t.estado} />
            {t.estado === "cancelada" ? <input type="hidden" name="motivo" value="Cancelada por el club" /> : null}
            <button disabled={enviando} className={`boton min-h-10 ${t.peligro ? "border border-peligro/40 text-peligro hover:bg-peligro/10" : "boton-secundario"}`}>{t.texto}</button>
          </form>
        ))}
      </div>
      {res.mensaje ? <Alerta tipo={res.ok ? "ok" : "error"}>{res.mensaje}</Alerta> : null}
    </div>
  );
}

export function FormCobro({ id, pagado, notas }: { id: string; pagado: boolean; notas: string | null }) {
  const [res, accion, enviando] = useActionState<EstadoAdmin, FormData>(actualizarCobroYNotas, {});
  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <label className="flex items-center gap-3"><input type="checkbox" name="pagado" defaultChecked={pagado} className="size-5 accent-lima" /> Pagada en el club</label>
      <Campo id="notas" etiqueta="Notas internas">
        <textarea id="notas" name="notas" rows={3} defaultValue={notas ?? ""} className="campo" />
      </Campo>
      {res.mensaje ? <Alerta tipo={res.ok ? "ok" : "error"}>{res.mensaje}</Alerta> : null}
      <BotonEnviar enviando={enviando} className="sm:w-auto">Guardar</BotonEnviar>
    </form>
  );
}

type Pista = { id: string; nombre: string };

export function FormReservaManual({ pistas, hoy, duraciones, inicial }: {
  pistas: Pista[]; hoy: string; duraciones: number[]; inicial: { pista?: string; fecha?: string; hora?: string };
}) {
  const [res, accion, enviando] = useActionState<EstadoAdmin, FormData>(crearReservaManual, {});
  const e = res.errores ?? {};
  const opciones = [...new Set([...duraciones, 30, 60, 90, 120, 180])].sort((a, b) => a - b);
  return (
    <form action={accion} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="pista" etiqueta="Pista" error={e.pista}>
          <select {...a11y("pista", e.pista)} defaultValue={inicial.pista ?? pistas[0]?.id} className="campo">
            {pistas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </Campo>
        <Campo id="fecha" etiqueta="Fecha" error={e.fecha}>
          <input {...a11y("fecha", e.fecha)} type="date" defaultValue={inicial.fecha ?? hoy} className="campo" />
        </Campo>
        <Campo id="hora" etiqueta="Hora de inicio" error={e.hora}>
          <input {...a11y("hora", e.hora)} type="time" step={900} defaultValue={inicial.hora ?? "18:00"} className="campo" />
        </Campo>
        <Campo id="duracion" etiqueta="Duración" error={e.duracion}>
          <select {...a11y("duracion", e.duracion)} defaultValue={duraciones[0] ?? 90} className="campo">
            {opciones.map((d) => <option key={d} value={d}>{d} min</option>)}
          </select>
        </Campo>
      </div>
      <fieldset className="space-y-4 rounded-2xl border border-borde p-4">
        <legend className="px-1 text-sm font-medium">Cliente</legend>
        <Campo id="cliente" etiqueta="Correo de un cliente registrado" error={e.cliente} ayuda="O deja vacío y rellena nombre y teléfono para alguien sin cuenta.">
          <input {...a11y("cliente", e.cliente)} type="email" className="campo" />
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="nombre" etiqueta="Nombre (sin cuenta)" error={e.nombre}>
            <input {...a11y("nombre", e.nombre)} className="campo" />
          </Campo>
          <Campo id="telefono" etiqueta="Teléfono (sin cuenta)" error={e.telefono}>
            <input {...a11y("telefono", e.telefono)} type="tel" className="campo" />
          </Campo>
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="precio" etiqueta="Precio manual en € (opcional)" error={e.precio} ayuda="Vacío = se calcula con las tarifas vigentes.">
          <input {...a11y("precio", e.precio)} inputMode="decimal" className="campo" />
        </Campo>
        <Campo id="notas" etiqueta="Notas internas">
          <input id="notas" name="notas" className="campo" />
        </Campo>
      </div>
      {res.mensaje ? <Alerta>{res.mensaje}</Alerta> : null}
      <BotonEnviar enviando={enviando} textoEnviando="Creando…" className="sm:w-auto">Crear reserva</BotonEnviar>
    </form>
  );
}

export function FormBloqueo({ pistas, fecha }: { pistas: Pista[]; fecha: string }) {
  const [res, accion, enviando] = useActionState<EstadoAdmin, FormData>(crearBloqueo, {});
  return (
    <form action={accion} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <input type="hidden" name="fecha" value={fecha} />
      <label className="space-y-1 text-sm"><span className="text-texto-2">Pista</span>
        <select name="pista" className="campo">{pistas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select>
      </label>
      <label className="space-y-1 text-sm"><span className="text-texto-2">Desde</span><input type="time" name="desde" step={900} defaultValue="10:00" className="campo" /></label>
      <label className="space-y-1 text-sm"><span className="text-texto-2">Hasta</span><input type="time" name="hasta" step={900} defaultValue="12:00" className="campo" /></label>
      <label className="space-y-1 text-sm"><span className="text-texto-2">Tipo</span>
        <select name="tipo" className="campo">
          <option value="mantenimiento">Mantenimiento</option><option value="clase">Clase</option><option value="torneo">Torneo</option><option value="evento">Evento</option><option value="otro">Otro</option>
        </select>
      </label>
      <label className="space-y-1 text-sm sm:col-span-2 lg:col-span-1"><span className="text-texto-2">Motivo (interno)</span><input name="motivo" className="campo" /></label>
      <div className="flex items-end"><BotonEnviar enviando={enviando}>Bloquear</BotonEnviar></div>
      {res.mensaje ? <div className="sm:col-span-2 lg:col-span-3"><Alerta tipo={res.ok ? "ok" : "error"}>{res.mensaje}</Alerta></div> : null}
      <p className="text-xs text-texto-3 sm:col-span-2 lg:col-span-3">Un bloqueo impide nuevas reservas en esa franja. Las reservas que ya existan no se cancelan solas.</p>
    </form>
  );
}
