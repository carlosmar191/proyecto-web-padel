"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import { construirRejilla, horaMadrid, puedeEmpezar, type Disponibilidad } from "@/lib/reservas/franjas";
import { formatearDuracion, formatearPrecio } from "@/lib/formato";
import { LEYENDA } from "@/components/rejilla-disponibilidad";
import { Alerta } from "@/components/formulario";
import { mensajeError } from "@/lib/reservas/errores";
import { clienteNavegador } from "@/lib/supabase/navegador";
import { confirmarReserva, type EstadoReserva, type Presupuesto } from "./acciones";

type Props = {
  disp: Disponibilidad;
  conectado: boolean;
  jugadores: { pedir: boolean; maximo: number };
  preseleccion: { pista?: string; hora?: string; duracion?: number };
  onRefrescar: () => void;
};

// Precio orientativo pedido directamente a Supabase (el definitivo lo recalcula el servidor al reservar).
const precios = new Map<string, Promise<Presupuesto>>();
function consultarPrecio(pista: string, inicio: string, duracion: number): Promise<Presupuesto> {
  const clave = `${pista}|${inicio}|${duracion}`;
  let p = precios.get(clave);
  if (!p) {
    p = (async (): Promise<Presupuesto> => {
      const sb = clienteNavegador();
      if (!sb) return { ok: false, mensaje: "Reservas no disponibles." };
      const { data, error } = await sb.rpc("calcular_precio", { p_pista: pista, p_inicio: inicio, p_duracion: duracion });
      if (error) return { ok: false, mensaje: mensajeError(error) };
      const fila = data?.[0];
      return fila ? { ok: true, precio_centimos: fila.precio_centimos } : { ok: false, mensaje: mensajeError({ message: "TARIFA_NO_CONFIGURADA" }) };
    })();
    precios.set(clave, p);
    p.then((r) => { if (!r.ok) precios.delete(clave); });
  }
  return p;
}

const fechaTexto = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Madrid" });

export function SelectorReserva({ disp, conectado, jugadores, preseleccion, onRefrescar }: Props) {
  const rejilla = useMemo(() => construirRejilla(disp), [disp]);
  const intervalo = disp.intervalo_inicio_minutos;

  const inicial = useMemo(() => {
    const p = rejilla.pistas.findIndex((x) => x.pista.slug === preseleccion.pista);
    if (p < 0 || !preseleccion.hora) return null;
    const c = rejilla.pistas[p].celdas.findIndex((x) => horaMadrid(x.inicio) === preseleccion.hora);
    return c >= 0 && rejilla.pistas[p].celdas[c].estado === "libre" ? { p, c } : null;
  }, [rejilla, preseleccion.pista, preseleccion.hora]);

  const [selElegida, setSel] = useState<{ p: number; c: number } | null>(inicial);
  // Si al refrescar alguien ha reservado la franja elegida, se suelta la selección.
  const sel = selElegida && rejilla.pistas[selElegida.p]?.celdas[selElegida.c]?.estado === "libre" ? selElegida : null;
  const ocupadaAlRefrescar = Boolean(selElegida && !sel);
  const celdas = sel ? rejilla.pistas[sel.p].celdas : [];
  const duraciones = sel ? disp.duraciones_permitidas.filter((d) => puedeEmpezar(celdas, sel.c, d, intervalo)) : [];
  const [duracion, setDuracion] = useState<number | null>(preseleccion.duracion ?? null);
  const durElegida = duracion && duraciones.includes(duracion) ? duracion : (duraciones[0] ?? null);

  const [precio, setPrecio] = useState<{ clave: string; r: Presupuesto } | null>(null);
  const [estado, accion, enviando] = useActionState<EstadoReserva, FormData>(confirmarReserva, {});

  const pistaSel = sel ? rejilla.pistas[sel.p].pista : null;
  const inicioIso = sel ? new Date(celdas[sel.c].inicio).toISOString() : null;

  const clavePrecio = pistaSel && inicioIso && durElegida ? `${pistaSel.id}|${inicioIso}|${durElegida}` : null;
  useEffect(() => {
    if (!pistaSel || !inicioIso || !durElegida || !clavePrecio) return;
    let vigente = true;
    void consultarPrecio(pistaSel.id, inicioIso, durElegida).then((r) => {
      if (vigente) setPrecio({ clave: clavePrecio, r });
    });
    return () => {
      vigente = false;
    };
  }, [pistaSel, inicioIso, durElegida, clavePrecio]);
  const presupuesto = precio && precio.clave === clavePrecio ? precio.r : null;
  const cargandoPrecio = Boolean(clavePrecio && !presupuesto);

  // Si otra persona se ha adelantado, recarga la disponibilidad.
  useEffect(() => {
    if (estado.codigoError === "FRANJA_OCUPADA") onRefrescar();
  }, [estado, onRefrescar]);

  const destinoAcceso = sel && durElegida
    ? `/acceso?aviso=reservar&siguiente=${encodeURIComponent(`/reservar?fecha=${disp.fecha}&pista=${pistaSel!.slug}&hora=${horaMadrid(celdas[sel.c].inicio)}&duracion=${durElegida}`)}`
    : "/acceso";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
      {ocupadaAlRefrescar ? (
        <div className="lg:col-span-2" role="status"><Alerta tipo="info">Alguien acaba de reservar la hora que habías elegido. Elige otra franja libre.</Alerta></div>
      ) : null}
      <div className="tarjeta overflow-x-auto p-2 sm:p-5">
        <table className="w-full border-separate border-spacing-1 text-sm sm:border-spacing-1.5">
          <caption className="sr-only">Elige una franja libre para reservar</caption>
          <thead>
            <tr>
              <th scope="col" className="w-12 text-left text-xs font-medium text-texto-3 sm:w-16">Hora</th>
              {rejilla.pistas.map(({ pista }) => (
                <th key={pista.id} scope="col" className="min-w-[4.5rem] pb-1 font-display text-base font-bold uppercase sm:text-lg">{pista.nombre}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rejilla.horas.map((h, fila) => (
              <tr key={h}>
                <th scope="row" className="pr-1 text-left text-xs font-semibold text-texto-2 tabular-nums">{horaMadrid(h)}</th>
                {rejilla.pistas.map(({ pista, celdas: cs }, p) => {
                  const c = cs[fila];
                  const elegida = sel && sel.p === p && durElegida && fila >= sel.c && fila < sel.c + Math.ceil(durElegida / intervalo);
                  const l = LEYENDA[c.estado];
                  if (c.estado !== "libre" || !disp.reservas_habilitadas) {
                    return (
                      <td key={pista.id} className={`h-11 rounded-lg border text-center text-xs font-semibold ${l.clase}`}>
                        <span className={c.estado === "libre" ? "" : "sr-only"}>{l.texto}</span>
                        {c.estado !== "libre" ? <span aria-hidden="true">{c.estado === "cerrada" || c.estado === "pasada" ? "·" : "—"}</span> : null}
                      </td>
                    );
                  }
                  return (
                    <td key={pista.id} className="h-11 p-0">
                      <button
                        type="button"
                        onClick={() => { setSel({ p, c: fila }); navigator.vibrate?.(10); }}
                        aria-pressed={Boolean(elegida)}
                        aria-label={`${pista.nombre}, ${horaMadrid(c.inicio)}, libre`}
                        style={{ animationDelay: `${Math.min(fila * 12 + p * 20, 300)}ms` }}
                        className={`celda-entrada size-full rounded-lg border text-xs font-semibold transition-[background-color,border-color,transform,color] duration-150 active:scale-90 ${
                          elegida ? "scale-[1.04] border-lima bg-lima text-fondo shadow-[0_6px_18px_-6px] shadow-lima/70" : "border-lima/40 bg-lima/15 text-lima hover:bg-lima/25"
                        }`}
                      >
                        {elegida ? horaMadrid(c.inicio) : "Libre"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {sel ? <div className="h-[55dvh] lg:hidden" aria-hidden="true" /> : null}
      </div>

      {/* Panel de resumen: hoja inferior en móvil, columna lateral en escritorio */}
      {sel && pistaSel ? (
        <aside
          aria-label="Resumen de la reserva"
          className="fixed inset-x-0 bottom-0 z-30 max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-borde-fuerte bg-superficie p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.9)] animate-subida lg:sticky lg:top-24 lg:z-auto lg:rounded-3xl lg:border lg:shadow-none"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="etiqueta">Tu reserva</p>
              <p className="mt-1 font-display text-3xl leading-none font-extrabold uppercase">{pistaSel.nombre} · {horaMadrid(celdas[sel.c].inicio)}</p>
              <p className="mt-1 text-sm text-texto-2 first-letter:uppercase">{fechaTexto.format(new Date(celdas[sel.c].inicio))}</p>
            </div>
            <button type="button" onClick={() => setSel(null)} className="grid size-10 shrink-0 place-items-center rounded-full border border-borde-fuerte" aria-label="Quitar selección">
              <X className="size-4" />
            </button>
          </div>

          <form action={accion} className="space-y-4">
            <input type="hidden" name="pista" value={pistaSel.id} />
            <input type="hidden" name="inicio" value={inicioIso ?? ""} />
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Duración</legend>
              {duraciones.length ? (
                <div className="flex flex-wrap gap-2">
                  {duraciones.map((d) => (
                    <label key={d} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lima ${d === durElegida ? "border-lima bg-lima text-fondo" : "border-borde-fuerte hover:border-texto-3"}`}>
                      <input type="radio" name="duracion" value={d} checked={d === durElegida} onChange={() => setDuracion(d)} className="sr-only" />
                      {formatearDuracion(d)}
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-aviso">No cabe ninguna duración permitida a esta hora. Elige otra franja.</p>
              )}
            </fieldset>

            {jugadores.pedir && durElegida ? (
              <fieldset className="space-y-2">
                <legend className="mb-1 text-sm font-medium">Jugadores (opcional)</legend>
                {Array.from({ length: jugadores.maximo - 1 }, (_, i) => (
                  <input key={i} name="jugador" placeholder={`Jugador ${i + 2}`} aria-label={`Nombre del jugador ${i + 2}`} className="campo min-h-11" maxLength={120} />
                ))}
              </fieldset>
            ) : null}

            {durElegida ? (
              <details className="text-sm">
                <summary className="cursor-pointer text-texto-2">¿Tienes un código promocional?</summary>
                <input name="promocion" aria-label="Código promocional" autoCapitalize="characters" className="campo mt-2 min-h-11 uppercase" maxLength={30} />
              </details>
            ) : null}

            <div className="flex items-end justify-between border-t border-borde pt-4">
              <span className="text-sm text-texto-2">Precio{durElegida ? ` · ${formatearDuracion(durElegida)}` : ""}</span>
              <span className="font-display text-4xl leading-none font-extrabold text-lima tabular-nums" aria-live="polite">
                {cargandoPrecio ? <LoaderCircle className="size-6 animate-spin" aria-label="Calculando precio" /> : presupuesto?.ok ? <span key={presupuesto.precio_centimos} className="inline-block animate-entrada">{formatearPrecio(presupuesto.precio_centimos)}</span> : "—"}
              </span>
            </div>
            {presupuesto && !presupuesto.ok ? <Alerta>{presupuesto.mensaje}</Alerta> : null}
            {estado.mensaje ? <Alerta>{estado.mensaje}</Alerta> : null}
            <p className="text-xs text-texto-3">Pago en el club. El precio final se confirma en el servidor y se aplica cualquier código válido.</p>

            {conectado ? (
              <button type="submit" disabled={enviando || !durElegida || !presupuesto?.ok} className="boton boton-primario w-full">
                {enviando ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
                {enviando ? "Reservando…" : "Confirmar reserva"}
              </button>
            ) : (
              <Link href={destinoAcceso} aria-disabled={!durElegida || !presupuesto?.ok} className="boton boton-primario w-full">
                Entrar para confirmar
              </Link>
            )}
          </form>
        </aside>
      ) : (
        <p className="tarjeta hidden p-6 text-texto-2 lg:block">Toca una franja <span className="font-semibold text-lima">libre</span> para elegir pista y hora.</p>
      )}
    </div>
  );
}
