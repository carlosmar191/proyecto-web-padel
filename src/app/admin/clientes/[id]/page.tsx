import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { clienteStaff } from "@/lib/admin/guardia";
import { enlaceTelefono, formatearPrecio } from "@/lib/formato";
import { formatearFechaCorta, formatearFranja } from "@/lib/reservas/presentacion";
import { EstadoReserva } from "@/components/tarjeta-reserva";
import { Cifra } from "../../componentes";

export const metadata: Metadata = { title: "Cliente" };
export function generateStaticParams() { return [{ id: "00000000-0000-0000-0000-000000000000" }]; }

export default async function FichaCliente({ params }: PageProps<"/admin/clientes/[id]">) {
  const { id } = await params;
  await connection();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { sb } = await clienteStaff();
  const [{ data: p }, { data: reservas }] = await Promise.all([
    sb.from("perfiles").select("*").eq("id", id).maybeSingle(),
    sb.from("reservas").select("id, codigo, inicio, fin, estado, precio_centimos, pagado, pista:pistas(nombre)").eq("perfil_id", id).order("inicio", { ascending: false }).limit(200),
  ]);
  if (!p) notFound();
  const r = reservas ?? [];
  const cuenta = (e: string) => r.filter((x) => x.estado === e).length;
  return (
    <div className="max-w-4xl">
      <Link href="/admin/clientes" className="mb-6 inline-flex items-center gap-1.5 text-sm text-texto-2 hover:text-texto"><ArrowLeft className="size-4" aria-hidden="true" /> Clientes</Link>
      <h1 className="font-display text-5xl leading-none font-extrabold uppercase">{p.nombre} {p.apellidos}</h1>
      <p className="mt-2 text-texto-2">{p.email}{p.telefono ? <> · <a href={enlaceTelefono(p.telefono)} className="hover:text-lima">{p.telefono}</a></> : null} · {p.acepta_comunicaciones ? "acepta novedades" : "no acepta novedades"}</p>
      <div className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Cifra etiqueta="Reservas" valor={r.length} />
        <Cifra etiqueta="Jugadas" valor={cuenta("completada")} />
        <Cifra etiqueta="Canceladas" valor={cuenta("cancelada")} />
        <Cifra etiqueta="No presentadas" valor={cuenta("no_presentada")} />
      </div>
      <section className="tarjeta p-5">
        <h2 className="mb-3 text-xl font-bold uppercase">Historial</h2>
        {r.length ? (
          <ul className="divide-y divide-borde text-sm">
            {r.map((x) => (
              <li key={x.id}><Link href={`/admin/reservas/${x.codigo}`} className="flex flex-wrap items-center gap-3 py-2.5 hover:text-lima">
                <span className="w-28 first-letter:uppercase">{formatearFechaCorta(x.inicio)}</span>
                <span className="w-24 tabular-nums">{formatearFranja(x.inicio, x.fin)}</span>
                <span className="flex-1">{x.pista?.nombre}</span>
                <span className="tabular-nums">{formatearPrecio(x.precio_centimos)}</span>
                <EstadoReserva estado={x.estado} />
              </Link></li>
            ))}
          </ul>
        ) : <p className="text-texto-2">Sin reservas.</p>}
      </section>
    </div>
  );
}
