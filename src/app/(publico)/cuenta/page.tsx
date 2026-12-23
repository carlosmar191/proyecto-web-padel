import type { Metadata } from "next";
import Link from "next/link";
import { BotonInstalar } from "@/components/app-instalable";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CalendarPlus, LogOut } from "lucide-react";
import { clienteServidor, perfilActual } from "@/lib/supabase/servidor";
import { TarjetaReserva, type ReservaLista } from "@/components/tarjeta-reserva";
import { Alerta } from "@/components/formulario";
import { separarReservas } from "@/lib/reservas/presentacion";
import { FormularioPerfil } from "./componentes";
import { cerrarSesion } from "../(auth)/acciones";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false } };

async function Contenido({ searchParams }: { searchParams: PageProps<"/cuenta">["searchParams"] }) {
  const sp = await searchParams;
  await connection();
  const perfil = await perfilActual();
  if (!perfil) redirect("/acceso?siguiente=/cuenta");

  const sb = await clienteServidor();
  const { data } = await sb
    .from("reservas")
    .select("id, codigo, inicio, fin, estado, precio_centimos, pista:pistas(nombre)")
    .eq("perfil_id", perfil.id)
    .order("inicio", { ascending: true })
    .limit(200);
  const reservas = (data ?? []) as ReservaLista[];
  const { proximas, anteriores } = separarReservas(reservas);

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="etiqueta mb-3">Mi cuenta</p>
          <h1 className="font-display text-5xl leading-none font-extrabold uppercase sm:text-6xl">Hola, {perfil.nombre || "jugador"}</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/reservar" className="boton boton-primario flex-1"><CalendarPlus className="size-4" aria-hidden="true" /> Nueva reserva</Link>
          <form action={cerrarSesion}>
            <button type="submit" className="boton boton-secundario"><LogOut className="size-4" aria-hidden="true" /><span className="sr-only sm:not-sr-only">Salir</span></button>
          </form>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {perfil.rol !== "cliente" ? <Link href="/admin" className="boton boton-secundario">Ir al panel del club</Link> : null}
        <BotonInstalar className="boton boton-secundario" />
      </div>
      {sp.aviso === "sin-permiso" ? <div className="mt-6"><Alerta>Tu cuenta no tiene acceso al panel del club.</Alerta></div> : null}
      {sp.aviso === "contrasena" ? <div className="mt-6"><Alerta tipo="ok">Contraseña actualizada.</Alerta></div> : null}

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-8">
          <section aria-labelledby="t-proximas">
            <h2 id="t-proximas" className="mb-4 text-2xl font-bold uppercase">Próximas reservas</h2>
            {proximas.length ? (
              <ul className="space-y-3">{proximas.map((r) => <li key={r.id}><TarjetaReserva r={r} /></li>)}</ul>
            ) : (
              <div className="tarjeta p-6 text-texto-2">
                No tienes reservas próximas. <Link href="/reservar" className="font-semibold text-lima hover:underline">Reserva una pista</Link>.
              </div>
            )}
          </section>
          <section aria-labelledby="t-anteriores">
            <h2 id="t-anteriores" className="mb-4 text-2xl font-bold uppercase">Historial</h2>
            {anteriores.length ? (
              <ul className="space-y-3">{anteriores.map((r) => <li key={r.id}><TarjetaReserva r={r} /></li>)}</ul>
            ) : (
              <p className="text-texto-2">Aquí verás tus reservas jugadas y canceladas.</p>
            )}
          </section>
        </div>
        <section aria-labelledby="t-perfil" className="tarjeta h-fit p-6">
          <h2 id="t-perfil" className="mb-5 text-2xl font-bold uppercase">Mis datos</h2>
          <FormularioPerfil perfil={perfil} />
          <p className="mt-6 text-sm text-texto-3">
            <Link href="/recuperar" className="underline hover:text-texto">Cambiar contraseña</Link>
          </p>
        </section>
      </div>
    </>
  );
}

export default function PaginaCuenta({ searchParams }: PageProps<"/cuenta">) {
  return (
    <div className="contenedor py-10 md:py-14">
      <Suspense fallback={<div className="tarjeta h-80 animate-pulse" aria-label="Cargando tu cuenta" />}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
