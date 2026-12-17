import type { Metadata } from "next";
import { connection } from "next/server";
import { clienteStaff } from "@/lib/admin/guardia";
import { obtenerConfiguracion } from "@/lib/datos/publico";
import { hoyMadrid } from "@/lib/reservas/franjas";
import { TituloAdmin } from "../../componentes";
import { FormReservaManual } from "../../formularios-reserva";

export const metadata: Metadata = { title: "Nueva reserva" };

export default async function NuevaReserva({ searchParams }: PageProps<"/admin/reservas/nueva">) {
  const sp = await searchParams;
  await connection();
  const { sb } = await clienteStaff();
  const [{ data: pistas }, club] = await Promise.all([
    sb.from("pistas").select("id, nombre").eq("estado", "activa").order("orden"),
    obtenerConfiguracion(),
  ]);
  const v = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  return (
    <div className="max-w-3xl">
      <TituloAdmin titulo="Nueva reserva">Reserva manual (teléfono, mostrador). Se aplican las mismas reglas de horario, bloqueos y solapes.</TituloAdmin>
      <div className="tarjeta p-6">
        <FormReservaManual pistas={pistas ?? []} hoy={hoyMadrid()} duraciones={club.duraciones_permitidas} inicial={{ pista: v("pista"), fecha: v("fecha"), hora: v("hora") }} />
      </div>
    </div>
  );
}
