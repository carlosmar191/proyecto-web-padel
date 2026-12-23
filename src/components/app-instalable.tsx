"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";

type EventoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

// Estado compartido: el navegador avisa una sola vez de que la app se puede instalar.
let eventoGuardado: EventoInstalar | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());
const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};

const esStandalone = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
const esIOS = () => typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);

/** Registra el service worker y escucha el aviso de «se puede instalar». Va una vez en el layout raíz. */
export function RegistroApp() {
  useEffect(() => {
    const guardar = (e: Event) => {
      e.preventDefault();
      eventoGuardado = e as EventoInstalar;
      avisar();
    };
    const instalada = () => {
      eventoGuardado = null;
      avisar();
    };
    window.addEventListener("beforeinstallprompt", guardar);
    window.addEventListener("appinstalled", instalada);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", guardar);
      window.removeEventListener("appinstalled", instalada);
    };
  }, []);
  return null;
}

type Modo = "oculto" | "android" | "ios";
function useModoInstalar(): Modo {
  return useSyncExternalStore(
    suscribir,
    () => (esStandalone() ? "oculto" : eventoGuardado ? "android" : esIOS() ? "ios" : "oculto"),
    () => "oculto",
  );
}

/** Botón «Instalar app». En Android abre el aviso del sistema; en iPhone explica los dos toques necesarios. */
export function BotonInstalar({ className = "boton boton-secundario w-full" }: { className?: string }) {
  const modo = useModoInstalar();
  const [ayudaIOS, setAyudaIOS] = useState(false);
  if (modo === "oculto") return null;

  async function instalar() {
    if (modo === "ios") return setAyudaIOS(true);
    const e = eventoGuardado;
    if (!e) return;
    await e.prompt();
    await e.userChoice;
    eventoGuardado = null;
    avisar();
  }

  return (
    <>
      <button type="button" onClick={() => void instalar()} className={className}>
        <Download className="size-4" aria-hidden="true" /> Instalar la app
      </button>
      {ayudaIOS ? (
        <div className="fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-sm" onClick={() => setAyudaIOS(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-instalar"
            className="w-full animate-subida rounded-t-3xl border-t border-borde-fuerte bg-superficie p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <h2 id="titulo-instalar" className="font-display text-2xl font-extrabold uppercase">Instalar en el iPhone</h2>
              <button type="button" onClick={() => setAyudaIOS(false)} className="grid size-10 place-items-center rounded-full border border-borde-fuerte" aria-label="Cerrar">
                <X className="size-4" />
              </button>
            </div>
            <ol className="space-y-4 text-texto-2">
              <li className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-superficie-2 text-lima"><Share className="size-5" aria-hidden="true" /></span>
                <span>Pulsa <strong className="text-texto">Compartir</strong> en la barra de Safari.</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-superficie-2 text-lima"><SquarePlus className="size-5" aria-hidden="true" /></span>
                <span>Elige <strong className="text-texto">Añadir a pantalla de inicio</strong> y confirma.</span>
              </li>
            </ol>
            <p className="mt-5 text-sm text-texto-3">Aparecerá el icono del club y se abrirá a pantalla completa, como una app.</p>
          </div>
        </div>
      ) : null}
    </>
  );
}
