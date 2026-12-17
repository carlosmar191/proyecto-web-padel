import { type NextRequest } from "next/server";
import { clienteServidor, perfilActual } from "@/lib/supabase/servidor";
import { consultarReservas, leerFiltros } from "@/lib/admin/consultas";
import { formatearFechaCorta, formatearFranja } from "@/lib/reservas/presentacion";

const celda = (v: unknown) => {
  const s = String(v ?? "");
  // Evita inyección de fórmulas al abrir el CSV en Excel
  const seguro = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${seguro.replace(/"/g, '""')}"`;
};

export async function GET(request: NextRequest) {
  const perfil = await perfilActual();
  if (!perfil || !perfil.activo || !["empleado", "administrador"].includes(perfil.rol)) {
    return new Response("No autorizado", { status: 403 });
  }
  const sb = await clienteServidor();
  const f = leerFiltros(Object.fromEntries(request.nextUrl.searchParams));
  const { data, error } = await consultarReservas(sb, f, 5000);
  if (error) return new Response("Error", { status: 500 });
  const cabecera = ["Código", "Fecha", "Hora", "Pista", "Cliente", "Correo", "Teléfono", "Estado", "Origen", "Importe (€)", "Pagado", "Notas"];
  const filas = (data ?? []).map((r) => [
    r.codigo, formatearFechaCorta(r.inicio), formatearFranja(r.inicio, r.fin), r.pista?.nombre,
    r.perfil ? `${r.perfil.nombre} ${r.perfil.apellidos}` : r.nombre_contacto,
    r.perfil?.email ?? "", r.perfil?.telefono ?? r.telefono_contacto ?? "", r.estado, r.origen,
    (r.precio_centimos / 100).toFixed(2).replace(".", ","), r.pagado ? "sí" : "no", r.notas ?? "",
  ]);
  const csv = "\uFEFF" + [cabecera, ...filas].map((f) => f.map(celda).join(";")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="reservas-${f.desde ?? "todas"}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
