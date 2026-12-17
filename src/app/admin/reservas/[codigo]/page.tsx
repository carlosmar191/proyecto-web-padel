import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { clienteStaff } from "@/lib/admin/guardia";
import { formatearDuracion, formatearPrecio, enlaceTelefono } from "@/lib/formato";
import { formatearFechaLarga, formatearFranja, minutosEntre } from "@/lib/reservas/presentacion";
import { EstadoReserva } from "@/components/tarjeta-reserva";
import { Alerta } from "@/components/formulario";
import { AccionesEstado, FormCobro } from "../../formularios-reserva";

export const metadata: Metadata = { title: "Reserva" };
export function generateStaticParams() { return [{ codigo: "LR-00000000" }]; }

const momento = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });

export default async function DetalleReserva({ params, searchParams }: PageProps<"/admin/reservas/[codigo]">) {
  const [{ codigo }, sp] = await Promise.all([params, searchParams]);
  await connection();
  const { sb } = await clienteStaff();
  const { data: r } = await sb.from("reservas")
    .select("*, pista:pistas(nombre), perfil:perfiles!reservas_perfil_id_fkey(id, nombre, apellidos, email, telefono), jugadores:reservas_jugadores(nombre, orden), historial:reservas_historial(id, estado_anterior, estado_nuevo, creado_en, detalle, actor:perfiles(nombre, rol)), promocion:promociones(codigo), avisos:notificaciones(id, tipo, estado, creado_en, destinatario)")
    .eq("codigo", codigo).maybeSingle();
  if (!r) notFound();
  const historial = [...(r.historial ?? [])].sort((a, b) => a.creado_en.localeCompare(b.creado_en));
  const telefono = r.perfil?.telefono ?? r.telefono_contacto;

  return (
    <div className="max-w-4xl">
      <Link href="/admin/reservas" className="mb-6 inline-flex items-center gap-1.5 text-sm text-texto-2 hover:text-texto"><ArrowLeft className="size-4" aria-hidden="true" /> Reservas</Link>
      {sp.nueva === "1" ? <div className="mb-6"><Alerta tipo="ok">Reserva creada.</Alerta></div> : null}
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-5xl leading-none font-extrabold">{r.codigo}</h1>
        <EstadoReserva estado={r.estado} />
        <span className="rounded-full border border-borde-fuerte px-2.5 py-0.5 text-xs text-texto-2">{r.origen === "web" ? "Web" : "Administración"}</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="tarjeta space-y-4 p-6">
          <h2 className="text-xl font-bold uppercase">Reserva</h2>
          <dl className="grid grid-cols-[6rem_1fr] gap-y-2 text-sm">
            <dt className="text-texto-3">Fecha</dt><dd className="first-letter:uppercase">{formatearFechaLarga(r.inicio)}</dd>
            <dt className="text-texto-3">Hora</dt><dd>{formatearFranja(r.inicio, r.fin)} ({formatearDuracion(minutosEntre(r.inicio, r.fin))})</dd>
            <dt className="text-texto-3">Pista</dt><dd>{r.pista?.nombre}</dd>
            <dt className="text-texto-3">Importe</dt><dd>{formatearPrecio(r.precio_centimos)}{r.promocion ? ` (código ${r.promocion.codigo}, base ${formatearPrecio(r.precio_base_centimos)})` : ""}</dd>
            {r.jugadores?.length ? (<><dt className="text-texto-3">Jugadores</dt><dd>{r.jugadores.map((j) => j.nombre).join(", ")}</dd></>) : null}
            {r.motivo_cancelacion ? (<><dt className="text-texto-3">Cancelación</dt><dd>{r.motivo_cancelacion}</dd></>) : null}
          </dl>
          <AccionesEstado id={r.id} estado={r.estado} />
        </section>
        <section className="tarjeta space-y-3 p-6">
          <h2 className="text-xl font-bold uppercase">Cliente</h2>
          {r.perfil ? (
            <>
              <p className="font-semibold">{r.perfil.nombre} {r.perfil.apellidos}</p>
              <p className="text-sm text-texto-2">{r.perfil.email}</p>
              <Link href={`/admin/clientes/${r.perfil.id}`} className="text-sm font-semibold text-lima hover:underline">Ver ficha del cliente</Link>
            </>
          ) : <p className="font-semibold">{r.nombre_contacto} <span className="text-sm font-normal text-texto-3">(sin cuenta)</span></p>}
          {telefono ? <p><a href={enlaceTelefono(telefono)} className="text-sm hover:text-lima">{telefono}</a></p> : null}
          <div className="border-t border-borde pt-4"><FormCobro id={r.id} pagado={r.pagado} notas={r.notas} /></div>
        </section>
      </div>
      <section className="tarjeta mt-6 p-6">
        <h2 className="mb-4 text-xl font-bold uppercase">Historial</h2>
        <ol className="space-y-2 text-sm">
          {historial.map((h) => (
            <li key={h.id} className="flex flex-wrap items-center gap-2">
              <span className="w-40 text-texto-3">{momento.format(new Date(h.creado_en))}</span>
              {h.estado_anterior ? <><EstadoReserva estado={h.estado_anterior} /> →</> : <span className="text-texto-2">Creada</span>}
              <EstadoReserva estado={h.estado_nuevo} />
              <span className="text-texto-3">{h.actor ? `por ${h.actor.nombre || h.actor.rol}` : "automático"}</span>
            </li>
          ))}
        </ol>
      </section>
      {r.avisos?.length ? (
        <section className="tarjeta mt-6 p-6">
          <h2 className="mb-4 text-xl font-bold uppercase">Avisos al cliente</h2>
          <ul className="space-y-2 text-sm">
            {[...r.avisos].sort((a, b) => a.creado_en.localeCompare(b.creado_en)).map((n) => (
              <li key={n.id} className="flex flex-wrap items-center gap-2">
                <span className="w-40 text-texto-3">{momento.format(new Date(n.creado_en))}</span>
                <span>{TIPOS_AVISO[n.tipo] ?? n.tipo}</span>
                <span className="text-texto-3">a {n.destinatario}</span>
                <span className={n.estado === "enviada" ? "text-lima" : n.estado === "fallida" ? "text-peligro" : "text-texto-3"}>· {ESTADOS_AVISO[n.estado]}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

const TIPOS_AVISO: Record<string, string> = {
  reserva_confirmada: "Correo de confirmación",
  reserva_pendiente: "Correo de reserva recibida",
  reserva_cancelada: "Correo de cancelación",
};
const ESTADOS_AVISO: Record<string, string> = {
  pendiente: "pendiente de envío",
  enviada: "enviado",
  fallida: "no se pudo enviar",
  sin_configurar: "guardado; el envío de correos aún no está configurado",
};
