"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { BotonInstalar } from "@/components/app-instalable";
import {
  LayoutDashboard, CalendarRange, ListChecks, Grid2x2, Clock, Euro, Users, Mail, Settings, ExternalLink, Newspaper, TicketPercent,
} from "lucide-react";

export const SECCIONES = [
  { href: "/admin", texto: "Resumen", icono: LayoutDashboard },
  { href: "/admin/calendario", texto: "Calendario", icono: CalendarRange },
  { href: "/admin/reservas", texto: "Reservas", icono: ListChecks },
  { href: "/admin/pistas", texto: "Pistas", icono: Grid2x2 },
  { href: "/admin/horarios", texto: "Horarios", icono: Clock },
  { href: "/admin/tarifas", texto: "Tarifas", icono: Euro },
  { href: "/admin/promociones", texto: "Promociones", icono: TicketPercent },
  { href: "/admin/noticias", texto: "Noticias", icono: Newspaper },
  { href: "/admin/clientes", texto: "Clientes", icono: Users },
  { href: "/admin/mensajes", texto: "Mensajes", icono: Mail },
  { href: "/admin/configuracion", texto: "Configuración", icono: Settings },
] as const;

export function Navegacion() {
  const ruta = usePathname();
  const activo = (href: string) => (href === "/admin" ? ruta === href : ruta.startsWith(href));
  return (
    <nav aria-label="Administración" className="lg:p-4">
      <ul className="flex gap-1 overflow-x-auto px-4 py-2 lg:flex-col lg:overflow-visible lg:p-0">
        {SECCIONES.map(({ href, texto, icono: Icono }) => (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              aria-current={activo(href) ? "page" : undefined}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-texto-2 transition-colors hover:bg-superficie-2 hover:text-texto aria-[current=page]:bg-lima aria-[current=page]:text-fondo"
            >
              <Icono className="size-4" aria-hidden="true" />
              {texto}
              <Pendiente />
            </Link>
          </li>
        ))}
        <li className="shrink-0 lg:mt-4 lg:border-t lg:border-borde lg:pt-4">
          <Link href="/" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-texto-3 hover:text-texto">
            <ExternalLink className="size-4" aria-hidden="true" /> Ver web
          </Link>
        </li>
        <li className="shrink-0">
          <BotonInstalar className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-texto-3 hover:text-texto" />
        </li>
      </ul>
    </nav>
  );
}

/** Punto que late mientras carga la sección pulsada. */
function Pendiente() {
  const { pending } = useLinkStatus();
  return <span aria-hidden="true" className={`ml-auto size-1.5 rounded-full bg-current transition-opacity ${pending ? "animate-pulso opacity-100" : "opacity-0"}`} />;
}
