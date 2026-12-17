"use client";

import { useActionState } from "react";
import { anadirEspecial, anadirHorario, guardarConfiguracion, guardarPista, guardarTarifa, subirFoto } from "./acciones-club";
import type { EstadoAdmin } from "./acciones-reservas";
import { Alerta, BotonEnviar, Campo, a11y } from "@/components/formulario";
import type { Tables } from "@/lib/supabase/tipos-bd";

const DIAS = ["L", "M", "X", "J", "V", "S", "D"];
const DIAS_LARGOS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
type Pista = { id: string; nombre: string };

function Resultado({ r }: { r: EstadoAdmin }) {
  return r.mensaje ? <Alerta tipo={r.ok ? "ok" : "error"}>{r.mensaje}</Alerta> : null;
}

function SelectorDias({ marcados = [1, 2, 3, 4, 5, 6, 7], error }: { marcados?: number[]; error?: string }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Días</legend>
      <div className="flex flex-wrap gap-1.5">
        {DIAS.map((d, i) => (
          <label key={d} title={DIAS_LARGOS[i]} className="cursor-pointer has-[:checked]:border-lima has-[:checked]:bg-lima has-[:checked]:text-fondo grid size-11 place-items-center rounded-full border border-borde-fuerte text-sm font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lima">
            <input type="checkbox" name="dia" value={i + 1} defaultChecked={marcados.includes(i + 1)} className="sr-only" aria-label={DIAS_LARGOS[i]} />
            {d}
          </label>
        ))}
      </div>
      {error ? <p className="mt-1 text-sm text-peligro">{error}</p> : null}
    </fieldset>
  );
}

export function FormPista({ pista }: { pista?: Tables<"pistas"> }) {
  const [r, accion, enviando] = useActionState<EstadoAdmin, FormData>(guardarPista, {});
  const e = r.errores ?? {};
  return (
    <form action={accion} className="space-y-4" noValidate>
      <input type="hidden" name="id" value={pista?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo id="nombre" etiqueta="Nombre" error={e.nombre}><input {...a11y("nombre", e.nombre)} defaultValue={pista?.nombre} className="campo" /></Campo>
        <Campo id="numero" etiqueta="Número" error={e.numero}><input {...a11y("numero", e.numero)} inputMode="numeric" defaultValue={pista?.numero ?? ""} className="campo" /></Campo>
        <Campo id="orden" etiqueta="Orden en la web"><input id="orden" name="orden" type="number" min={0} defaultValue={pista?.orden ?? 0} className="campo" /></Campo>
      </div>
      <Campo id="descripcion" etiqueta="Descripción"><textarea id="descripcion" name="descripcion" rows={3} defaultValue={pista?.descripcion ?? ""} className="campo" /></Campo>
      <Campo id="caracteristicas" etiqueta="Características (una por línea)" ayuda="Por ejemplo: cristal panorámico, césped, iluminación LED. Solo datos confirmados.">
        <textarea id="caracteristicas" name="caracteristicas" rows={3} defaultValue={pista?.caracteristicas.join("\n") ?? ""} className="campo" />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo id="cubierta" etiqueta="Tipo"><select id="cubierta" name="cubierta" defaultValue={pista?.cubierta === null || !pista ? "" : pista.cubierta ? "si" : "no"} className="campo"><option value="">Sin indicar</option><option value="si">Cubierta (indoor)</option><option value="no">Exterior</option></select></Campo>
        <Campo id="estado" etiqueta="Estado"><select id="estado" name="estado" defaultValue={pista?.estado ?? "activa"} className="campo"><option value="activa">Activa</option><option value="mantenimiento">Mantenimiento</option><option value="inactiva">Inactiva (oculta)</option></select></Campo>
        <Campo id="motivo_estado" etiqueta="Aviso público (opcional)"><input id="motivo_estado" name="motivo_estado" defaultValue={pista?.motivo_estado ?? ""} className="campo" /></Campo>
      </div>
      <Resultado r={r} />
      <BotonEnviar enviando={enviando} className="sm:w-auto">{pista ? "Guardar cambios" : "Crear pista"}</BotonEnviar>
    </form>
  );
}

export function FormFoto({ pistaId }: { pistaId: string }) {
  const [r, accion, enviando] = useActionState<EstadoAdmin, FormData>(subirFoto, {});
  return (
    <form action={accion} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <input type="hidden" name="pista" value={pistaId} />
      <label className="space-y-1 text-sm"><span className="text-texto-2">Foto (JPG, PNG o WebP, máx. 5 MB)</span><input type="file" name="foto" accept="image/jpeg,image/png,image/webp" className="campo py-2.5" /></label>
      <label className="space-y-1 text-sm"><span className="text-texto-2">Descripción para accesibilidad</span><input name="alt" className="campo" placeholder="Pista 1 vista desde el fondo" /></label>
      <BotonEnviar enviando={enviando} textoEnviando="Subiendo…" className="sm:w-auto">Subir</BotonEnviar>
      <div className="sm:col-span-3"><Resultado r={r} /></div>
    </form>
  );
}

export function FormHorario({ pistas }: { pistas: Pista[] }) {
  const [r, accion, enviando] = useActionState<EstadoAdmin, FormData>(anadirHorario, {});
  return (
    <form action={accion} className="space-y-4">
      <SelectorDias marcados={[1, 2, 3, 4, 5]} />
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-sm"><span className="text-texto-2">Apertura</span><input type="time" name="apertura" step={900} defaultValue="09:00" className="campo" /></label>
        <label className="space-y-1 text-sm"><span className="text-texto-2">Cierre</span><input type="time" name="cierre" step={900} defaultValue="23:00" className="campo" /></label>
        <label className="space-y-1 text-sm"><span className="text-texto-2">Aplica a</span>
          <select name="pista" className="campo"><option value="">Todo el club</option>{pistas.map((p) => <option key={p.id} value={p.id}>Solo {p.nombre}</option>)}</select>
        </label>
      </div>
      <Resultado r={r} />
      <BotonEnviar enviando={enviando} className="sm:w-auto">Añadir franja</BotonEnviar>
    </form>
  );
}

export function FormEspecial({ pistas }: { pistas: Pista[] }) {
  const [r, accion, enviando] = useActionState<EstadoAdmin, FormData>(anadirEspecial, {});
  return (
    <form action={accion} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label className="space-y-1 text-sm"><span className="text-texto-2">Fecha</span><input type="date" name="fecha" className="campo" required /></label>
      <label className="flex items-center gap-3 self-end pb-3 text-sm"><input type="checkbox" name="cerrado" className="size-5 accent-lima" /> Cerrado todo el día</label>
      <label className="space-y-1 text-sm"><span className="text-texto-2">Aplica a</span>
        <select name="pista" className="campo"><option value="">Todo el club</option>{pistas.map((p) => <option key={p.id} value={p.id}>Solo {p.nombre}</option>)}</select>
      </label>
      <label className="space-y-1 text-sm"><span className="text-texto-2">Apertura</span><input type="time" name="apertura" step={900} className="campo" /></label>
      <label className="space-y-1 text-sm"><span className="text-texto-2">Cierre</span><input type="time" name="cierre" step={900} className="campo" /></label>
      <label className="space-y-1 text-sm"><span className="text-texto-2">Motivo (se muestra en la web)</span><input name="motivo" className="campo" placeholder="Festivo local" /></label>
      <div className="sm:col-span-2 lg:col-span-3"><Resultado r={r} /></div>
      <div><BotonEnviar enviando={enviando}>Añadir día especial</BotonEnviar></div>
    </form>
  );
}

export function FormTarifa({ tarifa, pistas }: { tarifa?: Tables<"reglas_precios">; pistas: Pista[] }) {
  const [r, accion, enviando] = useActionState<EstadoAdmin, FormData>(guardarTarifa, {});
  const e = r.errores ?? {};
  return (
    <form action={accion} className="space-y-4" noValidate>
      <input type="hidden" name="id" value={tarifa?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="nombre" etiqueta="Nombre" error={e.nombre}><input {...a11y("nombre", e.nombre)} defaultValue={tarifa?.nombre} placeholder="Tarifa general" className="campo" /></Campo>
        <Campo id="descripcion" etiqueta="Descripción (opcional)"><input id="descripcion" name="descripcion" defaultValue={tarifa?.descripcion ?? ""} className="campo" /></Campo>
      </div>
      <SelectorDias marcados={tarifa?.dias_semana} error={e.dias} />
      <div className="grid gap-4 sm:grid-cols-4">
        <Campo id="desde" etiqueta="Desde" error={e.desde}><input {...a11y("desde", e.desde)} type="time" step={900} defaultValue={tarifa?.hora_desde.slice(0, 5) ?? "00:00"} className="campo" /></Campo>
        <Campo id="hasta" etiqueta="Hasta" error={e.hasta} ayuda="00:00 = fin del día"><input {...a11y("hasta", e.hasta)} type="time" step={900} defaultValue={tarifa ? (tarifa.hora_hasta.startsWith("23:59") ? "00:00" : tarifa.hora_hasta.slice(0, 5)) : "00:00"} className="campo" /></Campo>
        <Campo id="pista" etiqueta="Pista"><select id="pista" name="pista" defaultValue={tarifa?.pista_id ?? ""} className="campo"><option value="">Todas</option>{pistas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select></Campo>
        <Campo id="duracion" etiqueta="Precio para…"><select id="duracion" name="duracion" defaultValue={tarifa?.duracion_minutos ?? ""} className="campo"><option value="">Cada hora (proporcional)</option>{[60, 90, 120].map((d) => <option key={d} value={d}>Reserva de {d} min</option>)}</select></Campo>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <Campo id="precio" etiqueta="Precio (€)" error={e.precio}><input {...a11y("precio", e.precio)} inputMode="decimal" defaultValue={tarifa ? (tarifa.precio_centimos / 100).toFixed(2).replace(".", ",") : ""} className="campo" /></Campo>
        <Campo id="prioridad" etiqueta="Prioridad" ayuda="Gana la más alta si se solapan."><input id="prioridad" name="prioridad" type="number" defaultValue={tarifa?.prioridad ?? 0} className="campo" /></Campo>
        <Campo id="vigente_desde" etiqueta="Vigente desde"><input id="vigente_desde" name="vigente_desde" type="date" defaultValue={tarifa?.vigente_desde ?? ""} className="campo" /></Campo>
        <Campo id="vigente_hasta" etiqueta="Vigente hasta"><input id="vigente_hasta" name="vigente_hasta" type="date" defaultValue={tarifa?.vigente_hasta ?? ""} className="campo" /></Campo>
      </div>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-3"><input type="checkbox" name="activa" defaultChecked={tarifa?.activa ?? true} className="size-5 accent-lima" /> Activa</label>
        <label className="flex items-center gap-3"><input type="checkbox" name="visible" defaultChecked={tarifa?.visible_publico ?? true} className="size-5 accent-lima" /> Visible en la web</label>
      </div>
      <Resultado r={r} />
      <BotonEnviar enviando={enviando} className="sm:w-auto">{tarifa ? "Guardar tarifa" : "Crear tarifa"}</BotonEnviar>
    </form>
  );
}

function Check({ c, n, t, d }: { c: Tables<"configuracion_club">; n: keyof Tables<"configuracion_club">; t: string; d?: string }) {
  return (
    <label className="flex items-start gap-3 text-sm"><input type="checkbox" name={n} defaultChecked={Boolean(c[n])} className="mt-0.5 size-5 accent-lima" /><span>{t}{d ? <span className="block text-xs text-texto-3">{d}</span> : null}</span></label>
  );
}

export function FormConfiguracion({ c }: { c: Tables<"configuracion_club"> }) {
  const [r, accion, enviando] = useActionState<EstadoAdmin, FormData>(guardarConfiguracion, {});
  const e = r.errores ?? {};
  return (
    <form action={accion} className="space-y-8" noValidate>
      <fieldset className="tarjeta space-y-4 p-6">
        <legend className="sr-only">Datos del club</legend>
        <h2 className="text-xl font-bold uppercase">Datos del club</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="nombre" etiqueta="Nombre" error={e.nombre}><input {...a11y("nombre", e.nombre)} defaultValue={c.nombre} className="campo" /></Campo>
          <Campo id="eslogan" etiqueta="Frase de portada (opcional)"><input id="eslogan" name="eslogan" defaultValue={c.eslogan ?? ""} className="campo" /></Campo>
        </div>
        <Campo id="descripcion" etiqueta="Presentación del club (opcional)"><textarea id="descripcion" name="descripcion" rows={3} defaultValue={c.descripcion ?? ""} className="campo" /></Campo>
        <Campo id="direccion" etiqueta="Dirección" error={e.direccion}><input {...a11y("direccion", e.direccion)} defaultValue={c.direccion} className="campo" /></Campo>
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo id="telefono" etiqueta="Teléfono" error={e.telefono}><input {...a11y("telefono", e.telefono)} defaultValue={c.telefono ?? ""} className="campo" /></Campo>
          <Campo id="email" etiqueta="Correo" error={e.email}><input {...a11y("email", e.email)} type="email" defaultValue={c.email ?? ""} className="campo" /></Campo>
          <Campo id="whatsapp" etiqueta="WhatsApp" error={e.whatsapp}><input {...a11y("whatsapp", e.whatsapp)} defaultValue={c.whatsapp ?? ""} className="campo" /></Campo>
        </div>
        <Check c={c} n="telefono_confirmado" t="Teléfono confirmado" d="Solo entonces se publica en los datos para buscadores." />
        <Campo id="google_maps_url" etiqueta="Enlace de Google Maps" error={e.google_maps_url}><input {...a11y("google_maps_url", e.google_maps_url)} type="url" defaultValue={c.google_maps_url ?? ""} className="campo" /></Campo>
        <Campo id="indicaciones" etiqueta="Cómo llegar (opcional)"><textarea id="indicaciones" name="indicaciones" rows={2} defaultValue={c.indicaciones ?? ""} className="campo" /></Campo>
      </fieldset>

      <fieldset className="tarjeta space-y-4 p-6">
        <legend className="sr-only">Reservas</legend>
        <h2 className="text-xl font-bold uppercase">Reservas</h2>
        <Check c={c} n="reservas_habilitadas" t="Reserva online activada" d="Si está desactivada, la web solo muestra la disponibilidad." />
        <Check c={c} n="confirmacion_automatica" t="Confirmar reservas automáticamente" d="Si no, quedan pendientes hasta que el club las confirme." />
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Duraciones permitidas</legend>
          <div className="flex flex-wrap gap-2">
            {[30, 60, 90, 120, 150, 180].map((d) => (
              <label key={d} className="cursor-pointer rounded-full border border-borde-fuerte px-4 py-2 text-sm font-semibold has-[:checked]:border-lima has-[:checked]:bg-lima has-[:checked]:text-fondo">
                <input type="checkbox" name="duracion" value={d} defaultChecked={c.duraciones_permitidas.includes(d)} className="sr-only" />{d} min
              </label>
            ))}
          </div>
          {e.duracion ? <p className="mt-1 text-sm text-peligro">{e.duracion}</p> : null}
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo id="intervalo_inicio_minutos" etiqueta="Las reservas empiezan cada"><select id="intervalo_inicio_minutos" name="intervalo_inicio_minutos" defaultValue={c.intervalo_inicio_minutos} className="campo"><option value={15}>15 min</option><option value={30}>30 min</option><option value={60}>60 min</option></select></Campo>
          <Campo id="antelacion_minima_minutos" etiqueta="Antelación mínima (min)"><input id="antelacion_minima_minutos" name="antelacion_minima_minutos" type="number" min={0} defaultValue={c.antelacion_minima_minutos} className="campo" /></Campo>
          <Campo id="antelacion_maxima_dias" etiqueta="Se puede reservar hasta (días)"><input id="antelacion_maxima_dias" name="antelacion_maxima_dias" type="number" min={1} defaultValue={c.antelacion_maxima_dias} className="campo" /></Campo>
          <Campo id="max_reservas_activas_cliente" etiqueta="Reservas activas por cliente"><input id="max_reservas_activas_cliente" name="max_reservas_activas_cliente" type="number" min={1} defaultValue={c.max_reservas_activas_cliente} className="campo" /></Campo>
          <Campo id="horas_minimas_cancelacion" etiqueta="Cancelar online hasta (horas antes)" error={e.horas_minimas_cancelacion} ayuda="Vacío = el cliente no puede cancelar online."><input {...a11y("horas_minimas_cancelacion", e.horas_minimas_cancelacion)} inputMode="numeric" defaultValue={c.horas_minimas_cancelacion ?? ""} className="campo" /></Campo>
          <Campo id="minutos_expiracion_pendiente" etiqueta="Caducidad de pendientes (min)"><input id="minutos_expiracion_pendiente" name="minutos_expiracion_pendiente" type="number" min={5} defaultValue={c.minutos_expiracion_pendiente} className="campo" /></Campo>
          <Campo id="jugadores_por_reserva" etiqueta="Jugadores por reserva"><input id="jugadores_por_reserva" name="jugadores_por_reserva" type="number" min={1} max={8} defaultValue={c.jugadores_por_reserva} className="campo" /></Campo>
        </div>
        <Check c={c} n="pedir_nombres_jugadores" t="Pedir nombres de los demás jugadores (opcional para el cliente)" />
        <Campo id="texto_condiciones_reserva" etiqueta="Condiciones de reserva (texto legal revisado)" ayuda="Si lo rellenas, sustituye al borrador de la página de condiciones.">
          <textarea id="texto_condiciones_reserva" name="texto_condiciones_reserva" rows={5} defaultValue={c.texto_condiciones_reserva ?? ""} className="campo" />
        </Campo>
      </fieldset>

      <fieldset className="tarjeta space-y-4 border-aviso/30 p-6">
        <legend className="sr-only">Demostración</legend>
        <Check c={c} n="modo_demo" t="Mostrar aviso de datos de demostración" d="Desactívalo cuando pistas, horarios y precios sean los reales." />
      </fieldset>

      <div className="sticky bottom-4 space-y-3">
        <Resultado r={r} />
        <BotonEnviar enviando={enviando} textoEnviando="Guardando…" className="shadow-lima sm:w-auto">Guardar configuración</BotonEnviar>
      </div>
    </form>
  );
}
