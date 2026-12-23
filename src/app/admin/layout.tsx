import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import { Logo } from "@/components/logo";
import { Navegacion } from "./navegacion";
import { EsqueletoPanel } from "./componentes";

export const metadata: Metadata = { title: { default: "Administración", template: "%s · Administración" }, robots: { index: false } };

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 z-30 border-b border-borde bg-fondo/95 backdrop-blur lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-b-0 lg:bg-transparent">
        <div className="flex items-center justify-between px-4 pt-3 lg:hidden">
          <Link href="/admin" aria-label="Club Pádel La Roda, resumen del panel"><Logo /></Link>
          <span className="rounded-full border border-borde-fuerte px-2.5 py-1 text-xs text-texto-2">Panel</span>
        </div>
        <div className="hidden px-4 pt-6 pb-2 lg:block">
          <Link href="/admin" aria-label="Club Pádel La Roda, resumen del panel"><Logo /></Link>
          <p className="mt-2 text-xs tracking-[0.14em] text-texto-3 uppercase">Panel del club</p>
        </div>
        <Suspense fallback={<div className="h-12" />}>
          <Navegacion />
        </Suspense>
      </aside>
      <main id="contenido" className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <Suspense fallback={<EsqueletoPanel />}>
          <ViewTransition name="contenido">{children}</ViewTransition>
        </Suspense>
      </main>
    </div>
  );
}

