import type { Metadata } from "next";
import { connection } from "next/server";
import { clienteStaff } from "@/lib/admin/guardia";
import { Alerta } from "@/components/formulario";
import { TituloAdmin } from "../componentes";
import { FormConfiguracion } from "../formularios-club";

export const metadata: Metadata = { title: "Configuración" };

export default async function PaginaConfiguracion() {
  await connection();
  const { sb, perfil } = await clienteStaff();
  const { data: c } = await sb.from("configuracion_club").select("*").eq("id", 1).single();
  return (
    <div className="max-w-4xl">
      <TituloAdmin titulo="Configuración">Datos públicos del club y reglas de reserva.</TituloAdmin>
      {perfil.rol !== "administrador" ? (
        <Alerta tipo="info">Solo un administrador puede cambiar la configuración.</Alerta>
      ) : c ? <FormConfiguracion c={c} /> : null}
    </div>
  );
}
