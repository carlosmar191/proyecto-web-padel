import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Download, Plus } from "lucide-react";
import { clienteStaff } from "@/lib/admin/guardia";
import { consultarReservas, leerFiltros, ESTADOS_FILTRO } from "@/lib/admin/consultas";
import { formatearPrecio } from "@/lib/formato";
import { hoyMadrid, sumarDias } from "@/lib/reservas/franjas";
import { ESTADOS_RESERVA, formatearFechaCorta, formatearFranja } from "@/lib/reservas/presentacion";
import { EstadoReserva } from "@/components/tarjeta-reserva";
import { TituloAdmin, Vacio } from "../componentes";

export const metadata: Metadata = { title: "Reservas" };

export default async function PaginaReservas({ searchParams }: PageProps<"/admin/reservas">) {
  const sp = await searchParams;
  await connection();
  const { sb } = await clienteStaff();
  const hoy = hoyMadrid();
  const f = leerFiltros(sp);
  f.desde ??= hoy;
  f.hasta ??= sumarDias(hoy, 14);
  const [{ data: reservas, error }, { data: pistas }] = await Promise.all([
    consultarReservas(sb, f, 300),
    sb.from("pistas").select("id, nombre").order("orden"),
  ]);
  // La búsqueda por cliente registrado se filtra aquí (nombre, apellidos, correo o teléfono del perfil)
  const texto = f.q && !/^LR-/i.test(f.q) ? f.q.toLowerCase() : null;
  const filas = (reservas ?? []).filter((r) =>
    !texto ? true : [r.nombre_contacto, r.telefono_contacto, r.perfil?.nombre, r.perfil?.apellidos, r.perfil?.email, r.perfil?.telefono]
      .some((x) => x?.toLowerCase().includes(texto)));
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <TituloAdmin
        titulo="Reservas"
        acciones={
          <>
            <a href={`/admin/reservas/exportar?${qs}`} className="boton boton-secundario"><Download className="size-4" aria-hidden="true" /> CSV</a>
            <Link href="/admin/reservas/nueva" className="boton boton-primario"><Plus className="size-4" aria-hidden="true" /> Nueva</Link>
          </>
        }
      >
        Busca, filtra y gestiona las reservas.
      </TituloAdmin>

      <form className="tarjeta mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6" role="search">
        <label className="space-y-1 text-sm"><span className="text-texto-2">Desde</span><input type="date" name="desde" defaultValue={f.desde} className="campo" /></label>
        <label className="space-y-1 text-sm"><span className="text-texto-2">Hasta</span><input type="date" name="hasta" defaultValue={f.hasta} className="campo" /></label>
        <label className="space-y-1 text-sm"><span className="text-texto-2">Pista</span>
          <select name="pista" defaultValue={f.pista ?? ""} className="campo"><option value="">Todas</option>{pistas?.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select>
        </label>
        <label className="space-y-1 text-sm"><span className="text-texto-2">Estado</span>
          <select name="estado" defaultValue={f.estado ?? ""} className="campo"><option value="">Todos</option>{ESTADOS_FILTRO.map((e) => <option key={e} value={e}>{ESTADOS_RESERVA[e].texto}</option>)}</select>
        </label>
        <label className="space-y-1 text-sm lg:col-span-1"><span className="text-texto-2">Cliente o código</span><input type="search" name="q" defaultValue={f.q} placeholder="Nombre, teléfono, LR-…" className="campo" /></label>
        <div className="flex items-end"><button className="boton boton-primario w-full">Filtrar</button></div>
      </form>

      {error ? <Vacio>No se han podido cargar las reservas.</Vacio> : !filas.length ? <Vacio>No hay reservas con estos filtros.</Vacio> : (
        <div className="tarjeta overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <thead className="border-b border-borde text-left text-xs text-texto-3 uppercase">
              <tr><th className="p-3">Fecha</th><th className="p-3">Hora</th><th className="p-3">Pista</th><th className="p-3">Cliente</th><th className="p-3">Estado</th><th className="p-3 text-right">Importe</th><th className="p-3">Código</th></tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {filas.map((r) => (
                <tr key={r.id} className="hover:bg-superficie-2">
                  <td className="p-3 whitespace-nowrap first-letter:uppercase">{formatearFechaCorta(r.inicio)}</td>
                  <td className="p-3 whitespace-nowrap tabular-nums">{formatearFranja(r.inicio, r.fin)}</td>
                  <td className="p-3">{r.pista?.nombre}</td>
                  <td className="p-3">{r.perfil ? `${r.perfil.nombre} ${r.perfil.apellidos}` : <>{r.nombre_contacto} <span className="text-texto-3">(sin cuenta)</span></>}</td>
                  <td className="p-3"><EstadoReserva estado={r.estado} /></td>
                  <td className="p-3 text-right tabular-nums">{formatearPrecio(r.precio_centimos)}{r.pagado ? <span className="ml-1 text-lima" title="Pagado">●</span> : null}</td>
                  <td className="p-3"><Link href={`/admin/reservas/${r.codigo}`} className="font-semibold text-lima hover:underline">{r.codigo}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-borde p-3 text-xs text-texto-3">{filas.length} reservas · ● pagada</p>
        </div>
      )}
    </>
  );
}
