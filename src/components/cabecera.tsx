"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, UserRound, X } from "lucide-react";
import { Logo } from "./logo";
import { BotonInstalar } from "./app-instalable";

export const ENLACES = [
  { href: "/pistas", texto: "Pistas" },
  { href: "/precios", texto: "Precios" },
  { href: "/horarios", texto: "Horarios" },
  { href: "/noticias", texto: "Noticias" },
  { href: "/contacto", texto: "Contacto" },
] as const;

export function Cabecera() {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [desplazado, setDesplazado] = useState(false);

  useEffect(() => {
    const alDesplazar = () => setDesplazado(window.scrollY > 8);
    alDesplazar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, []);

  useEffect(() => {
    document.body.style.overflow = abierto ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [abierto]);

  const activo = (href: string) => ruta === href || ruta.startsWith(`${href}/`);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        desplazado || abierto ? "border-b border-borde bg-fondo/85 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="contenedor flex h-16 items-center justify-between gap-4 md:h-20">
        <Link href="/" aria-label="Club Pádel La Roda, inicio" onClick={() => setAbierto(false)}>
          <Logo />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {ENLACES.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              aria-current={activo(e.href) ? "page" : undefined}
              className="rounded-full px-4 py-2 text-sm font-medium text-texto-2 transition-colors hover:text-texto aria-[current=page]:text-lima"
            >
              {e.texto}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/cuenta"
            aria-label="Mi cuenta"
            aria-current={activo("/cuenta") ? "page" : undefined}
            onClick={() => setAbierto(false)}
            className="grid size-11 place-items-center rounded-full border border-borde-fuerte text-texto-2 transition-colors hover:text-texto aria-[current=page]:border-lima aria-[current=page]:text-lima"
          >
            <UserRound className="size-5" aria-hidden="true" />
          </Link>
          <Link href="/reservar" className="boton boton-primario hidden min-h-11 sm:inline-flex">
            Reservar pista
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-borde-fuerte md:hidden"
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setAbierto((v) => !v)}
          >
            {abierto ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {abierto ? (
        <nav id="menu-movil" aria-label="Menú móvil" className="contenedor h-[calc(100dvh-4rem)] pb-8 md:hidden">
          <ul className="flex flex-col border-t border-borde pt-4">
            {[{ href: "/", texto: "Inicio" }, ...ENLACES, { href: "/cuenta", texto: "Mi cuenta" }].map((e, i) => (
              <li key={e.href} className="animate-entrada" style={{ animationDelay: `${i * 40}ms` }}>
                <Link
                  href={e.href}
                  onClick={() => setAbierto(false)}
                  aria-current={ruta === e.href ? "page" : undefined}
                  className="flex items-center justify-between border-b border-borde py-4 font-display text-3xl font-bold uppercase aria-[current=page]:text-lima"
                >
                  {e.texto}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/reservar" onClick={() => setAbierto(false)} className="boton boton-primario mt-8 w-full">
            Reservar pista
          </Link>
          <div className="mt-3"><BotonInstalar /></div>
        </nav>
      ) : null}
    </header>
  );
}

/** Versión sin estado para mostrar mientras se resuelve la ruta actual. */
export function CabeceraSimple() {
  return (
    <header className="sticky top-0 z-40 border-b border-transparent">
      <div className="contenedor flex h-16 items-center justify-between gap-4 md:h-20">
        <Link href="/" aria-label="Club Pádel La Roda, inicio"><Logo /></Link>
        <Link href="/reservar" className="boton boton-primario min-h-11">Reservar pista</Link>
      </div>
    </header>
  );
}
