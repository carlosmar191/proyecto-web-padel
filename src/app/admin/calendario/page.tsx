import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { clienteStaff } from "@/lib/admin/guardia";
import { construirRejilla, hoyMadrid, horaMadrid, instanteMadrid, sumarDias, type Disponibilidad } from "@/lib/reservas/franjas";
import { formatearFranja } from "@/lib/reservas/presentacion";
import { TituloAdmin, Vacio } from "../componentes";
import { FormBloqueo } from "../formularios-reserva";
import { borrarBloqueo } from "../acciones-reservas";

export const metadata: Metadata = { title: "Calendario" };
const fechaLarga = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export default async function Calendario({ searchParams }: PageProps<"/admin/calendario">) {
  const sp = await searchParams;
  await connection();
  const { sb } = await clienteStaff();
  const hoy = hoyMadrid();
  const fecha = typeof sp.fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.fecha) ? sp.fecha : hoy;
  const desde = instanteMadrid(fecha).toISOString();
  const hasta = instanteMadrid(sumarDias(fecha, 1)).toISOString();

  const [disp, reservas, bloqueos, pistas] = await Promise.all([
    sb.rpc("disponibilidad", { p_fecha: fecha }),
    sb.from("reservas").select("id, codigo, inicio, fin, estado, nombre_contacto, pista_id, pagado, perfil:perfiles!reservas_perfil_id_fkey(nombre, apellidos)")
      .neq("estado", "cancelada").lt("inicio", hasta).gt("fin", desde),
    sb.from("bloqueos_pistas").select("id, inicio, fin, tipo, motivo, pista_id, pista:pistas(nombre)").lt("inicio", hasta).gt("fin", desde).order("inicio"),
    sb.from("pistas").select("id, nombre").eq("estado", "activa").order("orden"),
  ]);
  const d = disp.data as unknown as Disponibilidad | null;
  // En administración no se ocultan las horas pasadas
  const rejilla = d ? construirRejilla({ ...d, ahora: desde, antelacion_minima_minutos: 0 }) : null;
  const solapa = (a: string, b: string, t: number, paso: number) => Date.parse(a) < t + paso && t < Date.parse(b);
  const paso = (d?.intervalo_inicio_minutos ?? 30) * 60000;

  return (
    <>
      <TituloAdmin titulo="Calendario">
        <span className="first-letter:uppercase">{fechaLarga.format(new Date(`${fecha}T00:00:00Z`))}</span>
      </TituloAdmin>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Link href={`/admin/calendario?fecha=${sumarDias(fecha, -1)}`} className="boton boton-secundario min-h-10 px-3" aria-label="Día anterior"><ChevronLeft className="size-4" /></Link>
        <Link href={`/admin/calendario?fecha=${hoy}`} className="boton boton-secundario min-h-10">Hoy</Link>
        <Link href={`/admin/calendario?fecha=${sumarDias(fecha, 1)}`} className="boton boton-secundario min-h-10 px-3" aria-label="Día siguiente"><ChevronRight className="size-4" /></Link>
        <form className="flex gap-2"><input type="date" name="fecha" defaultValue={fecha} className="campo min-h-10 py-1" aria-label="Ir a fecha" /><button className="boton boton-secundario min-h-10">Ir</button></form>
      </div>

      {!rejilla || !rejilla.horas.length ? <Vacio>El club está cerrado este día o no hay pistas.</Vacio> : (
        <div className="tarjeta overflow-x-auto p-2 sm:p-4">
          <table className="w-full min-w-[24rem] table-fixed border-separate border-spacing-1 text-xs">
            <thead><tr><th className="w-14 text-left text-texto-3">Hora</th>{rejilla.pistas.map(({ pista }) => <th key={pista.id} className="w-28 font-display text-base uppercase">{pista.nombre}</th>)}</tr></thead>
            <tbody>
              {rejilla.horas.map((h, fila) => (
                <tr key={h}>
                  <th scope="row" className="text-left font-semibold text-texto-2 tabular-nums">{horaMadrid(h)}</th>
                  {rejilla.pistas.map(({ pista, celdas }) => {
                    const c = celdas[fila];
                    const res = (reservas.data ?? []).find((r) => r.pista_id === pista.id && solapa(r.inicio, r.fin, h, paso));
                    if (res) {
                      const empieza = Math.abs(Date.parse(res.inicio) - h) < 1000;
                      return (
                        <td key={pista.id} className={`h-10 rounded-md border px-2 ${res.estado === "pendiente" ? "border-aviso/40 bg-aviso/15" : "border-lima/40 bg-lima/20"}`}>
                          {empieza ? (
                            <Link href={`/admin/reservas/${res.codigo}`} className="block truncate font-semibold hover:underline">
                              {res.perfil ? `${res.perfil.nombre} ${res.perfil.apellidos}` : res.nombre_contacto} {res.pagado ? "●" : ""}
                            </Link>
                          ) : <span className="sr-only">continúa</span>}
                        </td>
                      );
                    }
                    if (c.estado === "bloqueada" || c.estado === "mantenimiento") return <td key={pista.id} className="h-10 rounded-md border border-aviso/30 bg-[repeating-linear-gradient(135deg,transparent_0_6px,rgb(255_194_75/0.12)_6px_12px)] text-center text-aviso">Bloqueada</td>;
                    if (c.estado === "cerrada") return <td key={pista.id} className="h-10 text-center text-texto-3/40">·</td>;
                    return (
                      <td key={pista.id} className="h-10 p-0">
                        <Link href={`/admin/reservas/nueva?pista=${pista.id}&fecha=${fecha}&hora=${horaMadrid(h)}`} className="grid size-full place-items-center rounded-md border border-dashed border-borde-fuerte text-texto-3 hover:border-lima hover:text-lima" aria-label={`Reservar ${pista.nombre} a las ${horaMadrid(h)}`}>+</Link>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="p-2 text-xs text-texto-3">Toca + para crear una reserva manual. ● pagada · amarillo: pendiente de confirmar.</p>
        </div>
      )}

      <section className="tarjeta mt-6 p-5">
        <h2 className="mb-4 text-xl font-bold uppercase">Bloquear horas este día</h2>
        <FormBloqueo pistas={pistas.data ?? []} fecha={fecha} />
        {bloqueos.data?.length ? (
          <ul className="mt-5 divide-y divide-borde border-t border-borde text-sm">
            {bloqueos.data.map((b) => (
              <li key={b.id} className="flex items-center gap-3 py-2.5">
                <span className="flex-1">{b.pista?.nombre} · {formatearFranja(b.inicio, b.fin)} · {b.tipo}{b.motivo ? ` · ${b.motivo}` : ""}</span>
                <form action={borrarBloqueo}><input type="hidden" name="id" value={b.id} /><button className="grid size-9 place-items-center rounded-full text-peligro hover:bg-peligro/10" aria-label="Quitar bloqueo"><Trash2 className="size-4" /></button></form>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </>
  );
}
