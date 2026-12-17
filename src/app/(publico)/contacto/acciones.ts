"use server";

import { z } from "zod";
import { clientePublico } from "@/lib/supabase/publico";

const esquema = z.object({
  nombre: z.string().trim().min(2, "Indica tu nombre.").max(120),
  email: z.email("Introduce un correo válido.").trim().max(200),
  telefono: z
    .string()
    .trim()
    .max(20)
    .regex(/^(\+?[0-9 ]{9,20})?$/, "Teléfono no válido.")
    .optional(),
  mensaje: z.string().trim().min(10, "El mensaje debe tener al menos 10 caracteres.").max(4000),
  privacidad: z.literal("on", { error: "Debes aceptar la política de privacidad." }),
});

export type EstadoContacto = {
  ok: boolean;
  mensaje?: string;
  errores?: Partial<Record<"nombre" | "email" | "telefono" | "mensaje" | "privacidad", string>>;
  valores?: Record<string, string>;
};

export async function enviarContacto(_previo: EstadoContacto, datos: FormData): Promise<EstadoContacto> {
  const valores = Object.fromEntries(
    ["nombre", "email", "telefono", "mensaje"].map((k) => [k, String(datos.get(k) ?? "")]),
  );

  // Campo trampa para bots: un humano no lo ve ni lo rellena.
  if (String(datos.get("web") ?? "").length > 0) {
    return { ok: true, mensaje: "Mensaje enviado. Te responderemos lo antes posible." };
  }

  const resultado = esquema.safeParse({
    ...valores,
    telefono: valores.telefono || undefined,
    privacidad: datos.get("privacidad") ?? undefined,
  });
  if (!resultado.success) {
    const errores: EstadoContacto["errores"] = {};
    for (const issue of resultado.error.issues) {
      const campo = issue.path[0] as keyof NonNullable<EstadoContacto["errores"]>;
      errores[campo] ??= issue.message;
    }
    return { ok: false, errores, valores };
  }

  const sb = clientePublico();
  if (!sb) {
    return { ok: false, mensaje: "El formulario aún no está conectado. Llámanos por teléfono, por favor.", valores };
  }
  const { nombre, email, telefono, mensaje } = resultado.data;
  const { error } = await sb.from("mensajes_contacto").insert({ nombre, email, mensaje, telefono: telefono ?? null });
  if (error) {
    console.error("[contacto]", error.message);
    return { ok: false, mensaje: "No hemos podido enviar el mensaje. Inténtalo de nuevo en unos minutos.", valores };
  }
  return { ok: true, mensaje: "Mensaje enviado. El club lo verá en su panel y te responderá lo antes posible." };
}
