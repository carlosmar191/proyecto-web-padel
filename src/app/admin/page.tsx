import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { clienteStaff } from "@/lib/admin/guardia";
import { formatearPrecio } from "@/lib/formato";
import { hoyMadrid, instanteMadrid, lunesDe, sumarDias, type Disponibilidad } from "@/lib/reservas/franjas";
import { formatearFranja } from "@/lib/reservas/presentacion";
import { EstadoReserva } from "@/components/tarjeta-reserva";
import { Cifra, TituloAdmin, Vacio } from "./componentes";

const diaCorto = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", timeZone: "UTC" });
const momento = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
const minutos = (a: string, b: string) => (new Date(b).getTime() - new Date(a).getTime()) / 60000;

export default async function Resumen() {
  await connection();
  const { sb, perfil } = await clienteStaff();
  const hoy = hoyMadrid();
  const lunes = lunesDe(hoy);
  const primeroMes = `${hoy.slice(0, 8)}01`;
  const desdeHoy = instanteMadrid(hoy).toISOString();
  const hastaHoy = instanteMadrid(sumarDias(hoy, 1)).toISOString();
  const hasta7 = instanteMadrid(sumarDias(hoy, 7)).toISOString();

  const [deHoy, semana, proximos7, mes, cancel, clientes, disp, actividad] = await Promise.all([
    sb.from("reservas").select("id, codigo, inicio, fin, estado, nombre_contacto, pista:pistas(nombre), perfil:perfiles!reservas_perfil_id_fkey(nombre, apellidos)")
      .neq("estado", "cancelada").gte("inicio", desdeHoy).lt("inicio", hastaHoy).order("inicio"),
    sb.from("reservas").select("id", { count: "exact", head: true }).neq("estado", "cancelada")
      .gte("inicio", instanteMadrid(lunes).toISOString()).lt("inicio", instanteMadrid(sumarDias(lunes, 7)).toISOString()),
    sb.from("reservas").select("inicio").neq("estado", "cancelada").gte("inicio", desdeHoy).lt("inicio", hasta7),
    sb.from("reservas").select("precio_centimos, pagado, estado").gte("inicio", instanteMadrid(primeroMes).toISOString()).neq("estado", "cancelada"),
    sb.from("reservas").select("id", { count: "exact", head: true }).eq("estado", "cancelada")
      .gte("cancelada_en", new Date(Date.parse(desdeHoy) - 7 * 86400000).toISOString()),
    sb.from("perfiles").select("id", { count: "exact", head: true }).eq("rol", "cliente"),
    sb.rpc("disponibilidad", { p_fecha: hoy }),
    sb.from("reservas_historial").select("id, creado_en, estado_anterior, estado_nuevo, reserva:reservas(codigo)").order("creado_en", { ascending: false }).limit(8),
  ]);

  const cobrado = (mes.data ?? []).filter((r) => r.pagado).reduce((s, r) => s + r.precio_centimos, 0);
  const pendienteCobro = (mes.data ?? []).filter((r) => !r.pagado && r.estado !== "no_presentada").reduce((s, r) => s + r.precio_centimos, 0);
  const d = disp.data as unknown as Disponibilidad | null;
  const ocupacion = (d?.pistas ?? []).map((p) => {
    const abierto = p.apertura.reduce((s, a) => s + minutos(a.inicio, a.fin), 0);
    const ocupado = p.ocupado.reduce((s, o) => s + minutos(o.inicio, o.fin), 0);
    return { nombre: p.nombre, pct: abierto ? Math.min(100, Math.round((ocupado / abierto) * 100)) : null };
  });
  const porDia = Array.from({ length: 7 }, (_, i) => {
    const f = sumarDias(hoy, i);
    const a = instanteMadrid(f).getTime(), b = instanteMadrid(sumarDias(f, 1)).getTime();
    return { f, n: (proximos7.data ?? []).filter((r) => { const t = Date.parse(r.inicio); return t >= a && t < b; }).length };
  });
  const maxDia = Math.max(1, ...porDia.map((x) => x.n));

  return (
    <>
      <TituloAdmin titulo={`Hola, ${perfil.nombre || "equipo"}`} acciones={<Link href="/admin/reservas/nueva" className="boton boton-primario">Nueva reserva</Link>}>
        Resumen del club para hoy.
      </TituloAdmin>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Cifra etiqueta="Reservas hoy" valor={deHoy.data?.length ?? 0} />
        <Cifra etiqueta="Reservas esta semana" valor={semana.count ?? 0} />
        <Cifra etiqueta="Cobrado este mes" valor={formatearPrecio(cobrado)} detalle={`Solo reservas marcadas como pagadas. Pendiente de cobro: ${formatearPrecio(pendienteCobro)}`} />
        <Cifra etiqueta="Clientes registrados" valor={clientes.count ?? 0} detalle={`${cancel.count ?? 0} ${(cancel.count ?? 0) === 1 ? "cancelación" : "cancelaciones"} en 7 días`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="tarjeta p-5" aria-labelledby="t-hoy">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="t-hoy" className="text-2xl font-bold uppercase">Hoy</h2>
            <Link href="/admin/calendario" className="inline-flex items-center gap-1 text-sm font-semibold text-lima hover:underline">Calendario <ArrowRight className="size-4" aria-hidden="true" /></Link>
          </div>
          {deHoy.data?.length ? (
            <ul className="divide-y divide-borde">
              {deHoy.data.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/reservas/${r.codigo}`} className="flex items-center gap-3 py-3 hover:text-lima">
                    <span className="w-24 shrink-0 font-semibold tabular-nums">{formatearFranja(r.inicio, r.fin)}</span>
                    <span className="min-w-0 flex-1 truncate">
                      {r.perfil ? `${r.perfil.nombre} ${r.perfil.apellidos}` : r.nombre_contacto} · <span className="text-texto-2">{r.pista?.nombre}</span>
                    </span>
                    <EstadoReserva estado={r.estado} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Vacio>No hay reservas para hoy.</Vacio>
          )}
        </section>

        <div className="space-y-6">
          <section className="tarjeta p-5" aria-labelledby="t-ocupacion">
            <h2 id="t-ocupacion" className="mb-4 text-2xl font-bold uppercase">Ocupación hoy</h2>
            {ocupacion.length ? (
              <ul className="space-y-3">
                {ocupacion.map((o) => (
                  <li key={o.nombre}>
                    <div className="mb-1 flex justify-between text-sm"><span>{o.nombre}</span><span className="font-semibold tabular-nums">{o.pct === null ? "Cerrada" : `${o.pct} %`}</span></div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-superficie-2"><div className="h-full rounded-full bg-lima" style={{ width: `${o.pct ?? 0}%` }} /></div>
                  </li>
                ))}
              </ul>
            ) : <p className="text-texto-2">Sin pistas.</p>}
          </section>
          <section className="tarjeta p-5" aria-labelledby="t-semana">
            <h2 id="t-semana" className="mb-4 text-2xl font-bold uppercase">Próximos 7 días</h2>
            <ul className="flex h-36 items-end gap-2">
              {porDia.map(({ f, n }) => (
                <li key={f} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-xs font-semibold tabular-nums">{n}</span>
                  <div className="w-full rounded-t-md bg-lima/80" style={{ height: `${(n / maxDia) * 90 + 2}px` }} aria-hidden="true" />
                  <span className="text-[0.7rem] text-texto-3">{diaCorto.format(new Date(`${f}T00:00:00Z`))}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="tarjeta mt-6 p-5" aria-labelledby="t-actividad">
        <h2 id="t-actividad" className="mb-4 text-2xl font-bold uppercase">Actividad reciente</h2>
        {actividad.data?.length ? (
          <ul className="divide-y divide-borde text-sm">
            {actividad.data.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <span className="w-32 text-texto-3">{momento.format(new Date(a.creado_en))}</span>
                <Link href={`/admin/reservas/${a.reserva?.codigo}`} className="font-semibold hover:text-lima">{a.reserva?.codigo}</Link>
                <span className="text-texto-2">{a.estado_anterior ? `${a.estado_anterior} → ` : "creada · "}</span>
                <EstadoReserva estado={a.estado_nuevo} />
              </li>
            ))}
          </ul>
        ) : <p className="text-texto-2">Sin actividad todavía.</p>}
      </section>
    </>
  );
}
