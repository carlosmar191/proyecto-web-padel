import "server-only";
import { redirect } from "next/navigation";
import { clienteServidor, perfilActual, type Perfil } from "@/lib/supabase/servidor";

/** Exige rol empleado o administrador. La RLS vuelve a comprobarlo en cada consulta. */
export async function exigirStaff(minimo: "empleado" | "administrador" = "empleado"): Promise<Perfil> {
  const perfil = await perfilActual();
  if (!perfil) redirect("/acceso?siguiente=/admin");
  const ok = perfil.activo && (perfil.rol === "administrador" || (minimo === "empleado" && perfil.rol === "empleado"));
  if (!ok) redirect("/cuenta?aviso=sin-permiso");
  return perfil;
}

/** Cliente con sesión, tras comprobar el rol. */
export async function clienteStaff(minimo: "empleado" | "administrador" = "empleado") {
  const perfil = await exigirStaff(minimo);
  return { sb: await clienteServidor(), perfil };
}
