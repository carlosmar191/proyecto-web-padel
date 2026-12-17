import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";
import { Logo } from "./logo";
import { enlaceTelefono } from "@/lib/formato";
import type { Configuracion } from "@/lib/datos/publico";

export function Pie({ club }: { club: Configuracion }) {
  return (
    <footer className="mt-24 border-t border-borde bg-superficie/40">
      <div className="contenedor grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm text-texto-2">
            Club de pádel en La Roda (Albacete). Reserva tu pista online y consulta horarios y tarifas actualizados.
          </p>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold tracking-[0.14em] text-texto-3 uppercase">Contacto</h2>
          <ul className="space-y-3 text-sm text-texto-2">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-lima" aria-hidden="true" />
              {club.google_maps_url ? (
                <a href={club.google_maps_url} target="_blank" rel="noopener noreferrer" className="hover:text-texto">
                  {club.direccion}
                </a>
              ) : (
                club.direccion
              )}
            </li>
            {club.telefono ? (
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-lima" aria-hidden="true" />
                <a href={enlaceTelefono(club.telefono)} className="hover:text-texto">
                  {club.telefono}
                </a>
              </li>
            ) : null}
            {club.email ? (
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-lima" aria-hidden="true" />
                <a href={`mailto:${club.email}`} className="hover:text-texto">
                  {club.email}
                </a>
              </li>
            ) : null}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold tracking-[0.14em] text-texto-3 uppercase">Club</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-texto-2 md:grid-cols-1">
            <li><Link href="/reservar" className="hover:text-texto">Reservar pista</Link></li>
            <li><Link href="/pistas" className="hover:text-texto">Pistas</Link></li>
            <li><Link href="/precios" className="hover:text-texto">Precios</Link></li>
            <li><Link href="/horarios" className="hover:text-texto">Horarios</Link></li>
            <li><Link href="/contacto" className="hover:text-texto">Contacto</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-borde">
        <div className="contenedor flex flex-col gap-3 py-6 text-xs text-texto-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© {club.nombre}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link href="/legal/aviso-legal" className="hover:text-texto">Aviso legal</Link></li>
            <li><Link href="/legal/privacidad" className="hover:text-texto">Privacidad</Link></li>
            <li><Link href="/legal/cookies" className="hover:text-texto">Cookies</Link></li>
            <li><Link href="/legal/condiciones-reserva" className="hover:text-texto">Condiciones de reserva</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
