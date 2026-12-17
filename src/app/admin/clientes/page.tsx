import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { clienteStaff } from "@/lib/admin/guardia";
import { TituloAdmin, Vacio } from "../componentes";

export const metadata: Metadata = { title: "Clientes" };
const fecha = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Madrid" });

export default async function PaginaClientes({ searchParams }: PageProps<"/admin/clientes">) {
  const sp = await searchParams;
  await connection();
  const { sb } = await clienteStaff();
  const q = typeof sp.q === "string" ? sp.q.replace(/[%,()*]/g, " ").trim().slice(0, 60) : "";
  let consulta = sb.from("perfiles").select("id, nombre, apellidos, email, telefono, rol, activo, creado_en, reservas:reservas!reservas_perfil_id_fkey(count)").order("creado_en", { ascending: false }).limit(300);
  if (q) consulta = consulta.or(`nombre.ilike.%${q}%,apellidos.ilike.%${q}%,email.ilike.%${q}%,telefono.ilike.%${q}%`);
  const { data } = await consulta;
  return (
    <>
      <TituloAdmin titulo="Clientes">Personas con cuenta en la web.</TituloAdmin>
      <form role="search" className="mb-6 flex gap-2"><input type="search" name="q" defaultValue={q} placeholder="Nombre, correo o teléfono" className="campo max-w-md" aria-label="Buscar cliente" /><button className="boton boton-primario">Buscar</button></form>
      {data?.length ? (
        <div className="tarjeta overflow-x-auto">
          <table className="w-full min-w-[40rem] text-sm">
            <thead className="border-b border-borde text-left text-xs text-texto-3 uppercase"><tr><th className="p-3">Nombre</th><th className="p-3">Correo</th><th className="p-3">Teléfono</th><th className="p-3">Reservas</th><th className="p-3">Alta</th><th className="p-3">Rol</th></tr></thead>
            <tbody className="divide-y divide-borde">
              {data.map((p) => (
                <tr key={p.id} className="hover:bg-superficie-2">
                  <td className="p-3"><Link href={`/admin/clientes/${p.id}`} className="font-semibold text-lima hover:underline">{p.nombre} {p.apellidos}</Link>{!p.activo ? <span className="ml-2 text-xs text-peligro">desactivado</span> : null}</td>
                  <td className="p-3 text-texto-2">{p.email}</td>
                  <td className="p-3 tabular-nums">{p.telefono}</td>
                  <td className="p-3 tabular-nums">{p.reservas?.[0]?.count ?? 0}</td>
                  <td className="p-3 text-texto-2">{fecha.format(new Date(p.creado_en))}</td>
                  <td className="p-3 capitalize">{p.rol}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Vacio>No hay clientes{q ? " que coincidan" : " todavía"}.</Vacio>}
    </>
  );
}
