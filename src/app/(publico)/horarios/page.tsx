import type { Metadata } from "next";
import { CalendarX2 } from "lucide-react";
import { CabeceraPagina } from "@/components/cabecera-pagina";
import { ResumenHorario } from "@/components/resumen-horario";
import { Pendiente } from "@/components/pendiente";
import { formatearHora } from "@/lib/formato";
import { obtenerHorarios, obtenerPistas } from "@/lib/datos/publico";

export const metadata: Metadata = {
  title: "Horario del club",
  description: "Horario de apertura de Club Pádel La Roda, festivos y cierres especiales.",
  alternates: { canonical: "/horarios" },
};

const fechaLarga = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export default async function PaginaHorarios() {
  const [{ semanal, especiales }, pistas] = await Promise.all([obtenerHorarios(), obtenerPistas()]);
  const nombres = Object.fromEntries(pistas.map((p) => [p.id, p.nombre]));
  const hayGeneral = semanal.some((h) => h.pista_id === null);
  return (
    <>
      <CabeceraPagina etiqueta="Horario" titulo="Horarios">
        Horario general del club. La disponibilidad de cada pista puede variar por reservas, mantenimiento o eventos.
      </CabeceraPagina>
      <section className="contenedor grid max-w-5xl gap-5 pt-12 lg:grid-cols-[1.2fr_1fr]">
        {hayGeneral ? (
          <div className="tarjeta p-6 sm:p-8">
            <h2 className="mb-5 text-2xl font-bold uppercase">Horario semanal</h2>
            <ResumenHorario semanal={semanal} />
          </div>
        ) : (
          <Pendiente titulo="Horario pendiente de confirmar">El club publicará aquí su horario de apertura.</Pendiente>
        )}
        <div className="tarjeta p-6 sm:p-8">
          <h2 className="mb-5 text-2xl font-bold uppercase">Festivos y cierres</h2>
          {especiales.length ? (
            <ul className="divide-y divide-borde">
              {especiales.map((e) => (
                <li key={e.id} className="flex gap-3 py-3">
                  <CalendarX2 className="mt-0.5 size-5 shrink-0 text-lima" aria-hidden="true" />
                  <div>
                    <p className="font-semibold first-letter:uppercase">{fechaLarga.format(new Date(`${e.fecha}T00:00:00Z`))}</p>
                    <p className="text-sm text-texto-2">
                      {e.cerrado ? "Cerrado" : `${formatearHora(e.hora_apertura!)}–${formatearHora(e.hora_cierre!)}`}
                      {e.pista_id ? ` · ${nombres[e.pista_id] ?? "Una pista"}` : ""}
                      {e.motivo ? ` · ${e.motivo}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-texto-2">No hay cierres ni horarios especiales anunciados.</p>
          )}
        </div>
      </section>
    </>
  );
}
