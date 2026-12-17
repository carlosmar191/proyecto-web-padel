import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Plus, Trash2 } from "lucide-react";
import { clienteStaff } from "@/lib/admin/guardia";
import { describirDias, formatearHora, formatearPrecio } from "@/lib/formato";
import { Alerta } from "@/components/formulario";
import { TituloAdmin, Vacio } from "../componentes";
import { FormTarifa } from "../formularios-club";
import { borrarTarifa } from "../acciones-club";

export const metadata: Metadata = { title: "Tarifas" };

export default async function PaginaTarifas({ searchParams }: PageProps<"/admin/tarifas">) {
  const sp = await searchParams;
  await connection();
  const { sb, perfil } = await clienteStaff();
  const esAdmin = perfil.rol === "administrador";
  const [{ data: tarifas }, { data: pistas }] = await Promise.all([
    sb.from("reglas_precios").select("*, pista:pistas(nombre)").order("prioridad", { ascending: false }).order("hora_desde"),
    sb.from("pistas").select("id, nombre").neq("estado", "inactiva").order("orden"),
  ]);
  const editar = typeof sp.editar === "string" ? tarifas?.find((t) => t.id === sp.editar) : undefined;
  return (
    <>
      <TituloAdmin titulo="Tarifas" acciones={esAdmin ? <Link href="/admin/tarifas?nueva=1" className="boton boton-primario"><Plus className="size-4" aria-hidden="true" /> Nueva tarifa</Link> : null}>
        El precio de cada reserva se calcula con la regla aplicable de mayor prioridad según día, hora de inicio, pista y duración.
      </TituloAdmin>
      {sp.ok === "1" ? <div className="mb-6"><Alerta tipo="ok">Tarifa guardada.</Alerta></div> : null}
      {!esAdmin ? <div className="mb-6"><Alerta tipo="info">Solo un administrador puede modificar las tarifas.</Alerta></div> : null}
      {esAdmin && (sp.nueva === "1" || editar) ? (
        <section className="tarjeta mb-8 p-6">
          <h2 className="mb-5 text-xl font-bold uppercase">{editar ? "Editar tarifa" : "Nueva tarifa"}</h2>
          <FormTarifa key={editar?.id ?? "nueva"} tarifa={editar} pistas={pistas ?? []} />
        </section>
      ) : null}
      {tarifas?.length ? (
        <div className="tarjeta overflow-x-auto">
          <table className="w-full min-w-[40rem] text-sm">
            <thead className="border-b border-borde text-left text-xs text-texto-3 uppercase"><tr><th className="p-3">Nombre</th><th className="p-3">Cuándo</th><th className="p-3">Pista</th><th className="p-3 text-right">Precio</th><th className="p-3">Prioridad</th><th className="p-3">Estado</th><th className="p-3"><span className="sr-only">Acciones</span></th></tr></thead>
            <tbody className="divide-y divide-borde">
              {tarifas.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 font-semibold">{t.nombre}</td>
                  <td className="p-3 text-texto-2">{describirDias(t.dias_semana)} · {formatearHora(t.hora_desde)}–{formatearHora(t.hora_hasta)}</td>
                  <td className="p-3">{t.pista?.nombre ?? "Todas"}</td>
                  <td className="p-3 text-right tabular-nums">{formatearPrecio(t.precio_centimos)} <span className="text-texto-3">{t.duracion_minutos ? `/ ${t.duracion_minutos} min` : "/ hora"}</span></td>
                  <td className="p-3 tabular-nums">{t.prioridad}</td>
                  <td className="p-3">{t.activa ? <span className="text-lima">Activa</span> : <span className="text-texto-3">Inactiva</span>}{!t.visible_publico ? <span className="text-texto-3"> · oculta</span> : null}</td>
                  <td className="p-3">
                    {esAdmin ? (
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/tarifas?editar=${t.id}`} className="rounded-full px-3 py-1.5 text-lima hover:bg-lima/10">Editar</Link>
                        <form action={borrarTarifa}><input type="hidden" name="id" value={t.id} /><button className="grid size-8 place-items-center rounded-full text-peligro hover:bg-peligro/10" aria-label={`Borrar ${t.nombre}`}><Trash2 className="size-4" /></button></form>
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Vacio>No hay tarifas. Sin tarifas, la web no permite reservar online.</Vacio>}
    </>
  );
}
