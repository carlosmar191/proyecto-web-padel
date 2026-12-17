import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Plus } from "lucide-react";
import { clienteStaff } from "@/lib/admin/guardia";
import { formatearPrecio } from "@/lib/formato";
import { fechaMadrid } from "@/lib/reservas/franjas";
import { formatearFechaCorta } from "@/lib/reservas/presentacion";
import { Alerta } from "@/components/formulario";
import { TituloAdmin, Vacio } from "../componentes";
import { FormPromocion } from "../formularios-contenido";
import { alternarPromocion } from "../acciones-contenido";

export const metadata: Metadata = { title: "Códigos promocionales" };

export default async function PaginaPromociones({ searchParams }: PageProps<"/admin/promociones">) {
  const sp = await searchParams;
  await connection();
  const ahora = new Date().toISOString();
  const { sb, perfil } = await clienteStaff();
  const esAdmin = perfil.rol === "administrador";
  const [{ data: promos }, { data: usos }] = await Promise.all([
    sb.from("promociones").select("*").order("creado_en", { ascending: false }),
    sb.from("reservas").select("promocion_id").not("promocion_id", "is", null).neq("estado", "cancelada"),
  ]);
  const cuenta = new Map<string, number>();
  for (const u of usos ?? []) if (u.promocion_id) cuenta.set(u.promocion_id, (cuenta.get(u.promocion_id) ?? 0) + 1);
  const editar = typeof sp.editar === "string" ? promos?.find((p) => p.id === sp.editar) : undefined;

  const vigencia = (p: NonNullable<typeof promos>[number]) => {
    if (!p.activa) return <span className="text-texto-3">Desactivada</span>;
    if (p.vigente_hasta && p.vigente_hasta < ahora) return <span className="text-texto-3">Caducada</span>;
    if (p.vigente_desde && p.vigente_desde > ahora) return <span className="text-aviso">Desde {formatearFechaCorta(p.vigente_desde)}</span>;
    if (p.usos_maximos && (cuenta.get(p.id) ?? 0) >= p.usos_maximos) return <span className="text-texto-3">Agotada</span>;
    return <span className="text-lima">Activa{p.vigente_hasta ? ` hasta ${formatearFechaCorta(p.vigente_hasta)}` : ""}</span>;
  };

  return (
    <>
      <TituloAdmin titulo="Códigos promocionales" acciones={esAdmin ? <Link href="/admin/promociones?nueva=1" className="boton boton-primario"><Plus className="size-4" aria-hidden="true" /> Nuevo código</Link> : null}>
        Descuentos que el cliente aplica al reservar escribiendo el código. El precio final siempre lo calcula el servidor.
      </TituloAdmin>
      {sp.ok === "1" ? <div className="mb-6"><Alerta tipo="ok">Código guardado.</Alerta></div> : null}
      {!esAdmin ? <div className="mb-6"><Alerta tipo="info">Solo un administrador puede crear o cambiar códigos.</Alerta></div> : null}
      {esAdmin && (sp.nueva === "1" || editar) ? (
        <section className="tarjeta mb-8 p-6">
          <h2 className="mb-5 text-xl font-bold uppercase">{editar ? "Editar código" : "Nuevo código"}</h2>
          <FormPromocion
            key={editar?.id ?? "nuevo"}
            promo={editar}
            desde={editar?.vigente_desde ? fechaMadrid(editar.vigente_desde) : undefined}
            hasta={editar?.vigente_hasta ? fechaMadrid(editar.vigente_hasta) : undefined}
          />
        </section>
      ) : null}
      {promos?.length ? (
        <div className="tarjeta overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="border-b border-borde text-left text-xs text-texto-3 uppercase"><tr><th className="p-3">Código</th><th className="p-3">Descuento</th><th className="p-3">Usos</th><th className="p-3">Estado</th><th className="p-3"><span className="sr-only">Acciones</span></th></tr></thead>
            <tbody className="divide-y divide-borde">
              {promos.map((p) => (
                <tr key={p.id}>
                  <td className="p-3"><span className="font-mono font-semibold">{p.codigo}</span>{p.descripcion ? <span className="block text-xs text-texto-3">{p.descripcion}</span> : null}</td>
                  <td className="p-3 tabular-nums">{p.tipo === "porcentaje" ? `${p.valor} %` : formatearPrecio(p.valor)}</td>
                  <td className="p-3 tabular-nums">{cuenta.get(p.id) ?? 0}{p.usos_maximos ? ` / ${p.usos_maximos}` : ""}</td>
                  <td className="p-3">{vigencia(p)}</td>
                  <td className="p-3">
                    {esAdmin ? (
                      <div className="flex items-center justify-end gap-1">
                        <form action={alternarPromocion}>
                          <input type="hidden" name="id" value={p.id} /><input type="hidden" name="activa" value={p.activa ? "0" : "1"} />
                          <button className="rounded-full px-3 py-1.5 text-texto-2 hover:bg-superficie-2">{p.activa ? "Desactivar" : "Activar"}</button>
                        </form>
                        <Link href={`/admin/promociones?editar=${p.id}`} className="rounded-full px-3 py-1.5 text-lima hover:bg-lima/10">Editar</Link>
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Vacio>No hay códigos promocionales.</Vacio>}
    </>
  );
}
