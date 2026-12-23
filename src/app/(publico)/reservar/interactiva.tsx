"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Info, RefreshCw } from "lucide-react";
import { Leyenda, RejillaDisponibilidad } from "@/components/rejilla-disponibilidad";
import { construirRejilla, sumarDias, type Disponibilidad } from "@/lib/reservas/franjas";
import { clienteNavegador } from "@/lib/supabase/navegador";
import { SelectorReserva } from "./selector";

const fmtDia = new Intl.DateTimeFormat("es-ES", { weekday: "short", timeZone: "UTC" });
const fmtNum = new Intl.DateTimeFormat("es-ES", { day: "numeric", timeZone: "UTC" });
const fmtMes = new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: "UTC" });
const fmtLarga = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const DIAS_VISIBLES = 14;
const REFRESCO_MS = 30_000;

type Props = {
  hoy: string;
  fechaInicial: string;
  dispInicial: Disponibilidad;
  conectado: boolean;
  jugadores: { pedir: boolean; maximo: number };
  preseleccion: { pista?: string; hora?: string; duracion?: number };
};

async function pedirDisponibilidad(fecha: string): Promise<Disponibilidad | null> {
  const sb = clienteNavegador();
  if (!sb) return null;
  const { data, error } = await sb.rpc("disponibilidad", { p_fecha: fecha });
  return error || !data ? null : (data as unknown as Disponibilidad);
}

/**
 * Reserva sin recargar la página: el cambio de día es instantáneo porque la
 * disponibilidad se pide directamente a Supabase desde el móvil, se guarda en memoria
 * y los días siguientes se precargan en segundo plano. Se refresca sola cada 30 s.
 */
export function ReservaInteractiva({ hoy, fechaInicial, dispInicial, conectado, jugadores, preseleccion }: Props) {
  const cache = useRef(new Map<string, Disponibilidad>([[fechaInicial, dispInicial]]));
  const [fecha, setFecha] = useState(fechaInicial);
  const [disp, setDisp] = useState<Disponibilidad>(dispInicial);
  const [cargando, setCargando] = useState(false);
  const [sinConexion, setSinConexion] = useState(false);
  const [version, setVersion] = useState(0);
  const fechaActual = useRef(fechaInicial);
  const tira = useRef<HTMLUListElement>(null);
  const dias = Array.from({ length: DIAS_VISIBLES }, (_, i) => sumarDias(hoy, i));

  const cargar = useCallback(async (f: string, silencioso = false) => {
    const d = await pedirDisponibilidad(f);
    if (!d) {
      if (!silencioso && fechaActual.current === f) setSinConexion(true);
      return null;
    }
    cache.current.set(f, d);
    if (fechaActual.current === f) {
      setDisp(d);
      setSinConexion(false);
    }
    return d;
  }, []);

  async function elegirDia(f: string) {
    if (f === fechaActual.current) return;
    fechaActual.current = f;
    setFecha(f);
    setVersion((v) => v + 1);
    navigator.vibrate?.(8);
    // Actualiza la dirección sin recargar, para que «atrás» y compartir funcionen.
    const url = new URL(window.location.href);
    url.searchParams.set("fecha", f);
    ["hora", "duracion"].forEach((k) => url.searchParams.delete(k));
    window.history.replaceState(window.history.state, "", url);
    const guardada = cache.current.get(f);
    if (guardada) {
      setDisp(guardada);
      void cargar(f, true); // revalida en segundo plano
      return;
    }
    setCargando(true);
    await cargar(f);
    if (fechaActual.current === f) setCargando(false);
  }

  // Precarga de los próximos días cuando el móvil está libre.
  useEffect(() => {
    const pendientes = dias.filter((d) => !cache.current.has(d)).slice(0, 7);
    let cancelado = false;
    const precargar = async () => {
      for (const d of pendientes) {
        if (cancelado) return;
        await cargar(d, true);
      }
    };
    // Safari aún no tiene requestIdleCallback: se espera un poco tras la carga.
    const t = window.setTimeout(() => void precargar(), 700);
    return () => {
      cancelado = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar
  }, []);

  // Refresco periódico y al volver a la pestaña: la rejilla siempre está al día.
  useEffect(() => {
    const refrescar = () => {
      if (document.visibilityState === "visible") void cargar(fechaActual.current, true);
    };
    const t = window.setInterval(refrescar, REFRESCO_MS);
    document.addEventListener("visibilitychange", refrescar);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", refrescar);
    };
  }, [cargar]);

  // Mantiene visible el día elegido en la tira.
  useEffect(() => {
    tira.current?.querySelector('[aria-current="date"]')?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [fecha]);

  const rejilla = construirRejilla(disp);
  const mostrarDe = disp.fecha === fecha;

  return (
    <div className="space-y-6">
      <nav aria-label="Elegir fecha" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0">
        <ul ref={tira} className="flex gap-2 pb-1">
          {dias.map((d) => {
            const f = new Date(`${d}T00:00:00Z`);
            const actual = d === fecha;
            return (
              <li key={d}>
                <button
                  type="button"
                  onClick={() => void elegirDia(d)}
                  aria-current={actual ? "date" : undefined}
                  className={`flex w-16 flex-col items-center rounded-2xl border py-2.5 transition-[background-color,border-color,transform] duration-200 active:scale-95 ${
                    actual ? "border-lima bg-lima text-fondo shadow-[0_8px_24px_-10px] shadow-lima/60" : "border-borde bg-superficie hover:border-borde-fuerte"
                  }`}
                >
                  <span className="text-[0.7rem] font-semibold uppercase opacity-80">{d === hoy ? "Hoy" : fmtDia.format(f)}</span>
                  <span className="font-display text-2xl leading-tight font-extrabold">{fmtNum.format(f)}</span>
                  <span className="text-[0.7rem] uppercase opacity-70">{fmtMes.format(f)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <h2 key={fecha} className="animate-entrada text-2xl font-bold uppercase first-letter:uppercase">
          {fmtLarga.format(new Date(`${fecha}T00:00:00Z`))}
        </h2>
        <Leyenda />
      </div>

      {sinConexion ? (
        <p className="flex items-center gap-3 rounded-2xl border border-aviso/30 bg-aviso/10 p-4 text-sm text-aviso" role="status">
          No se ha podido actualizar la disponibilidad.
          <button type="button" onClick={() => void cargar(fecha)} className="ml-auto inline-flex items-center gap-1.5 font-semibold underline">
            <RefreshCw className="size-4" aria-hidden="true" /> Reintentar
          </button>
        </p>
      ) : null}

      <div className={`relative transition-opacity duration-200 ${cargando || !mostrarDe ? "pointer-events-none opacity-40" : ""}`} aria-busy={cargando}>
        {cargando ? <div className="brillo pointer-events-none absolute inset-0 z-10 rounded-3xl" aria-hidden="true" /> : null}
        {!disp.pistas.length ? (
          <p className="tarjeta p-6 text-texto-2">El club aún no ha publicado sus pistas.</p>
        ) : !rejilla.horas.length ? (
          <p key={`cerrado-${version}`} className="tarjeta animate-entrada p-6 text-texto-2">No hay horario de apertura para este día.</p>
        ) : disp.reservas_habilitadas ? (
          <SelectorReserva
            key={`${disp.fecha}`}
            disp={disp}
            conectado={conectado}
            jugadores={jugadores}
            preseleccion={disp.fecha === fechaInicial ? preseleccion : {}}
            onRefrescar={() => void cargar(fechaActual.current, true)}
          />
        ) : (
          <RejillaDisponibilidad rejilla={rejilla} />
        )}
      </div>

      {!disp.reservas_habilitadas ? (
        <p className="flex gap-3 rounded-2xl border border-info/30 bg-info/10 p-4 text-sm text-info">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          La reserva online aún no está activada por el club. Puedes consultar la disponibilidad y reservar por teléfono.
        </p>
      ) : null}
    </div>
  );
}
