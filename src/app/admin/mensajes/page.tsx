import type { Metadata } from "next";
import { connection } from "next/server";
import { clienteStaff } from "@/lib/admin/guardia";
import { enlaceTelefono } from "@/lib/formato";
import { TituloAdmin, Vacio } from "../componentes";
import { marcarMensaje } from "../acciones-club";

export const metadata: Metadata = { title: "Mensajes" };
const momento = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });

export default async function PaginaMensajes() {
  await connection();
  const { sb } = await clienteStaff();
  const { data } = await sb.from("mensajes_contacto").select("*").order("creado_en", { ascending: false }).limit(200);
  return (
    <>
      <TituloAdmin titulo="Mensajes">Mensajes del formulario de contacto. Responde por correo o teléfono.</TituloAdmin>
      {data?.length ? (
        <ul className="space-y-3">
          {data.map((m) => (
            <li key={m.id} className={`tarjeta p-5 ${m.leido ? "opacity-70" : "border-lima/30"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{!m.leido ? <span className="mr-2 inline-block size-2 rounded-full bg-lima" aria-label="Sin leer" /> : null}{m.nombre}</p>
                <span className="text-xs text-texto-3">{momento.format(new Date(m.creado_en))}</span>
              </div>
              <p className="mt-1 text-sm text-texto-2"><a href={`mailto:${m.email}`} className="hover:text-lima">{m.email}</a>{m.telefono ? <> · <a href={enlaceTelefono(m.telefono)} className="hover:text-lima">{m.telefono}</a></> : null}</p>
              <p className="mt-3 whitespace-pre-line">{m.mensaje}</p>
              <form action={marcarMensaje} className="mt-3">
                <input type="hidden" name="id" value={m.id} /><input type="hidden" name="leido" value={m.leido ? "0" : "1"} />
                <button className="text-sm font-semibold text-lima hover:underline">{m.leido ? "Marcar como no leído" : "Marcar como leído"}</button>
              </form>
            </li>
          ))}
        </ul>
      ) : <Vacio>No hay mensajes.</Vacio>}
    </>
  );
}
