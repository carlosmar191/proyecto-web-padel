import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Plus, Trash2 } from "lucide-react";
import { clienteStaff } from "@/lib/admin/guardia";
import { urlImagen } from "@/lib/datos/publico";
import { EstadoPista } from "@/components/tarjeta-pista";
import { Alerta } from "@/components/formulario";
import { TituloAdmin, Vacio } from "../componentes";
import { FormFoto, FormPista } from "../formularios-club";
import { borrarFoto } from "../acciones-club";

export const metadata: Metadata = { title: "Pistas" };

export default async function PaginaPistas({ searchParams }: PageProps<"/admin/pistas">) {
  const sp = await searchParams;
  await connection();
  const { sb } = await clienteStaff();
  const { data: pistas } = await sb.from("pistas").select("*, fotos:pistas_fotos(*)").order("orden").order("numero");
  const editar = typeof sp.editar === "string" ? pistas?.find((p) => p.id === sp.editar) : undefined;
  const nueva = sp.nueva === "1";

  return (
    <>
      <TituloAdmin titulo="Pistas" acciones={<Link href="/admin/pistas?nueva=1" className="boton boton-primario"><Plus className="size-4" aria-hidden="true" /> Nueva pista</Link>}>
        Alta, edición, estado, fotos y características.
      </TituloAdmin>
      {sp.ok === "1" ? <div className="mb-6"><Alerta tipo="ok">Pista guardada. La web pública ya está actualizada.</Alerta></div> : null}
      {nueva || editar ? (
        <section className="tarjeta mb-8 p-6">
          <h2 className="mb-5 text-xl font-bold uppercase">{editar ? `Editar ${editar.nombre}` : "Nueva pista"}</h2>
          <FormPista key={editar?.id ?? "nueva"} pista={editar} />
          {editar ? (
            <div className="mt-8 border-t border-borde pt-6">
              <h3 className="mb-4 text-lg font-bold uppercase">Fotos</h3>
              {editar.fotos.length ? (
                <ul className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {editar.fotos.sort((a, b) => a.orden - b.orden).map((f) => (
                    <li key={f.id} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-borde">
                      <Image src={urlImagen("pistas", f.ruta)} alt={f.texto_alternativo || editar.nombre} fill sizes="25vw" className="object-cover" />
                      <form action={borrarFoto} className="absolute top-2 right-2">
                        <input type="hidden" name="id" value={f.id} />
                        <button className="grid size-9 place-items-center rounded-full bg-fondo/80 text-peligro" aria-label="Borrar foto"><Trash2 className="size-4" /></button>
                      </form>
                    </li>
                  ))}
                </ul>
              ) : <p className="mb-4 text-sm text-texto-2">Sin fotos: la web muestra una ilustración.</p>}
              <FormFoto pistaId={editar.id} />
            </div>
          ) : null}
        </section>
      ) : null}
      {pistas?.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {pistas.map((p) => (
            <li key={p.id} className="tarjeta flex items-center justify-between gap-3 p-5">
              <div>
                <p className="font-display text-2xl font-bold uppercase">{p.nombre}</p>
                <div className="mt-1 flex items-center gap-2 text-sm text-texto-2"><EstadoPista estado={p.estado} /> {p.fotos.length} fotos</div>
              </div>
              <Link href={`/admin/pistas?editar=${p.id}`} className="boton boton-secundario min-h-10">Editar</Link>
            </li>
          ))}
        </ul>
      ) : <Vacio>No hay pistas. Crea la primera.</Vacio>}
    </>
  );
}
