import type { Metadata } from "next";
import { connection } from "next/server";
import { Trash2 } from "lucide-react";
import { clienteStaff } from "@/lib/admin/guardia";
import { DIAS_SEMANA, formatearHora } from "@/lib/formato";
import { hoyMadrid } from "@/lib/reservas/franjas";
import { TituloAdmin } from "../componentes";
import { FormEspecial, FormHorario } from "../formularios-club";
import { borrarHorario } from "../acciones-club";

export const metadata: Metadata = { title: "Horarios" };
const fechaLarga = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function Borrar({ id, tabla }: { id: string; tabla: "semanal" | "especial" }) {
  return (
    <form action={borrarHorario}>
      <input type="hidden" name="id" value={id} /><input type="hidden" name="tabla" value={tabla} />
      <button className="grid size-8 place-items-center rounded-full text-peligro hover:bg-peligro/10" aria-label="Borrar"><Trash2 className="size-4" /></button>
    </form>
  );
}

export default async function PaginaHorarios() {
  await connection();
  const { sb } = await clienteStaff();
  const [{ data: semanal }, { data: especiales }, { data: pistas }] = await Promise.all([
    sb.from("horarios_apertura").select("*, pista:pistas(nombre)").order("dia_semana").order("hora_apertura"),
    sb.from("horarios_especiales").select("*, pista:pistas(nombre)").gte("fecha", hoyMadrid()).order("fecha"),
    sb.from("pistas").select("id, nombre").neq("estado", "inactiva").order("orden"),
  ]);
  return (
    <>
      <TituloAdmin titulo="Horarios">Horario semanal del club (o de una pista concreta) y días especiales. Los días especiales prevalecen.</TituloAdmin>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="tarjeta p-6">
          <h2 className="mb-4 text-xl font-bold uppercase">Horario semanal</h2>
          <ul className="mb-6 divide-y divide-borde">
            {DIAS_SEMANA.map((dia, i) => {
              const franjas = (semanal ?? []).filter((h) => h.dia_semana === i + 1);
              return (
                <li key={dia} className="flex flex-wrap items-center gap-2 py-2.5">
                  <span className="w-24 text-texto-2">{dia}</span>
                  {franjas.length ? franjas.map((f) => (
                    <span key={f.id} className="inline-flex items-center gap-1 rounded-full border border-borde-fuerte py-0.5 pr-0.5 pl-3 text-sm tabular-nums">
                      {formatearHora(f.hora_apertura)}–{formatearHora(f.hora_cierre)}{f.pista ? ` · ${f.pista.nombre}` : ""}
                      <Borrar id={f.id} tabla="semanal" />
                    </span>
                  )) : <span className="text-sm text-texto-3">Cerrado</span>}
                </li>
              );
            })}
          </ul>
          <h3 className="mb-3 font-semibold">Añadir franja</h3>
          <FormHorario pistas={pistas ?? []} />
        </section>
        <section className="tarjeta p-6">
          <h2 className="mb-4 text-xl font-bold uppercase">Festivos y días especiales</h2>
          {especiales?.length ? (
            <ul className="mb-6 divide-y divide-borde text-sm">
              {especiales.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-36 first-letter:uppercase">{fechaLarga.format(new Date(`${e.fecha}T00:00:00Z`))}</span>
                  <span className="flex-1">{e.cerrado ? "Cerrado" : `${formatearHora(e.hora_apertura!)}–${formatearHora(e.hora_cierre!)}`}{e.pista ? ` · ${e.pista.nombre}` : ""}{e.motivo ? ` · ${e.motivo}` : ""}</span>
                  <Borrar id={e.id} tabla="especial" />
                </li>
              ))}
            </ul>
          ) : <p className="mb-6 text-sm text-texto-2">No hay días especiales próximos.</p>}
          <FormEspecial pistas={pistas ?? []} />
        </section>
      </div>
    </>
  );
}
