import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { clienteStaff } from "@/lib/admin/guardia";
import { urlImagen } from "@/lib/datos/publico";
import { fechaHoraMadrid } from "@/lib/reservas/franjas";
import { formatearFechaCorta } from "@/lib/reservas/presentacion";
import { Alerta } from "@/components/formulario";
import { TituloAdmin, Vacio } from "../componentes";
import { CATEGORIAS_NOTICIA, FormNoticia } from "../formularios-contenido";
import { borrarNoticia } from "../acciones-contenido";

export const metadata: Metadata = { title: "Noticias" };

export default async function PaginaNoticias({ searchParams }: PageProps<"/admin/noticias">) {
  const sp = await searchParams;
  await connection();
  const ahora = new Date().toISOString();
  const { sb } = await clienteStaff();
  const { data: noticias } = await sb.from("noticias").select("*").order("creado_en", { ascending: false });
  const editar = typeof sp.editar === "string" ? noticias?.find((n) => n.id === sp.editar) : undefined;

  const estado = (n: NonNullable<typeof noticias>[number]) => {
    if (n.estado === "publicada") {
      return n.publicada_en && n.publicada_en > ahora
        ? <span className="text-aviso">Programada · {formatearFechaCorta(n.publicada_en)}</span>
        : <span className="text-lima">Publicada</span>;
    }
    return <span className="text-texto-3">{n.estado === "borrador" ? "Borrador" : "Archivada"}</span>;
  };

  return (
    <>
      <TituloAdmin titulo="Noticias" acciones={<Link href="/admin/noticias?nueva=1" className="boton boton-primario"><Plus className="size-4" aria-hidden="true" /> Nueva noticia</Link>}>
        Torneos, eventos y avisos del club. Solo las publicadas se ven en la web.
      </TituloAdmin>
      {sp.ok === "1" ? <div className="mb-6"><Alerta tipo="ok">Noticia guardada.</Alerta></div> : null}
      {sp.nueva === "1" || editar ? (
        <section className="tarjeta mb-8 p-6">
          <h2 className="mb-5 text-xl font-bold uppercase">{editar ? "Editar noticia" : "Nueva noticia"}</h2>
          <FormNoticia
            key={editar?.id ?? "nueva"}
            noticia={editar}
            publicadaLocal={editar?.publicada_en ? fechaHoraMadrid(editar.publicada_en) : undefined}
            urlImagenActual={editar?.imagen_ruta ? urlImagen("noticias", editar.imagen_ruta) : undefined}
          />
        </section>
      ) : null}
      {noticias?.length ? (
        <div className="tarjeta overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="border-b border-borde text-left text-xs text-texto-3 uppercase"><tr><th className="p-3">Título</th><th className="p-3">Categoría</th><th className="p-3">Estado</th><th className="p-3"><span className="sr-only">Acciones</span></th></tr></thead>
            <tbody className="divide-y divide-borde">
              {noticias.map((n) => (
                <tr key={n.id}>
                  <td className="p-3 font-semibold">{n.titulo}</td>
                  <td className="p-3 text-texto-2">{CATEGORIAS_NOTICIA[n.categoria]}</td>
                  <td className="p-3">{estado(n)}</td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-1">
                      {n.estado === "publicada" && n.publicada_en && n.publicada_en <= ahora ? (
                        <Link href={`/noticias/${n.slug}`} className="grid size-8 place-items-center rounded-full text-texto-2 hover:bg-superficie-2" aria-label={`Ver ${n.titulo} en la web`}><ExternalLink className="size-4" /></Link>
                      ) : null}
                      <Link href={`/admin/noticias?editar=${n.id}`} className="rounded-full px-3 py-1.5 text-lima hover:bg-lima/10">Editar</Link>
                      <form action={borrarNoticia}><input type="hidden" name="id" value={n.id} /><button className="grid size-8 place-items-center rounded-full text-peligro hover:bg-peligro/10" aria-label={`Borrar ${n.titulo}`}><Trash2 className="size-4" /></button></form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Vacio>Todavía no hay noticias.</Vacio>}
    </>
  );
}
