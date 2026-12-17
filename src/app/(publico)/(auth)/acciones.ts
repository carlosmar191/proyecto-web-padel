"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { clienteServidor, rutaSegura } from "@/lib/supabase/servidor";
import { SITE_URL } from "@/lib/supabase/entorno";

export type EstadoFormulario = {
  ok?: boolean;
  mensaje?: string;
  errores?: Record<string, string>;
  valores?: Record<string, string>;
};

function erroresDe(issues: z.core.$ZodIssue[]) {
  const errores: Record<string, string> = {};
  for (const i of issues) errores[String(i.path[0])] ??= i.message;
  return errores;
}

const email = z.email("Introduce un correo válido.").trim().toLowerCase();
const contrasena = z.string().min(8, "Mínimo 8 caracteres.").max(72, "Máximo 72 caracteres.");

export async function iniciarSesion(_p: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const valores = { email: String(datos.get("email") ?? "") };
  const r = z.object({ email, contrasena: z.string().min(1, "Introduce tu contraseña.") }).safeParse({
    email: datos.get("email"),
    contrasena: datos.get("contrasena"),
  });
  if (!r.success) return { errores: erroresDe(r.error.issues), valores };
  const sb = await clienteServidor();
  const { error } = await sb.auth.signInWithPassword({ email: r.data.email, password: r.data.contrasena });
  if (error) {
    return {
      mensaje: error.code === "email_not_confirmed" ? "Confirma tu correo antes de entrar: revisa tu bandeja de entrada." : "Correo o contraseña incorrectos.",
      valores,
    };
  }
  redirect(rutaSegura(datos.get("siguiente")));
}

export async function registrarse(_p: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const valores = Object.fromEntries(["nombre", "apellidos", "telefono", "email"].map((k) => [k, String(datos.get(k) ?? "")]));
  const r = z
    .object({
      nombre: z.string().trim().min(2, "Indica tu nombre.").max(80),
      apellidos: z.string().trim().min(2, "Indica tus apellidos.").max(120),
      telefono: z.string().trim().regex(/^\+?[0-9 ]{9,20}$/, "Teléfono no válido."),
      email,
      contrasena,
      privacidad: z.literal("on", { error: "Debes aceptar la política de privacidad." }),
    })
    .safeParse({ ...valores, contrasena: datos.get("contrasena"), privacidad: datos.get("privacidad") ?? undefined });
  if (!r.success) return { errores: erroresDe(r.error.issues), valores };

  const siguiente = rutaSegura(datos.get("siguiente"));
  const sb = await clienteServidor();
  const { data, error } = await sb.auth.signUp({
    email: r.data.email,
    password: r.data.contrasena,
    options: {
      data: {
        nombre: r.data.nombre,
        apellidos: r.data.apellidos,
        telefono: r.data.telefono,
        acepta_comunicaciones: datos.get("comunicaciones") === "on",
      },
      emailRedirectTo: `${SITE_URL}/auth/confirmar?siguiente=${encodeURIComponent(siguiente)}`,
    },
  });
  if (error) {
    if (error.code === "weak_password") return { errores: { contrasena: "Contraseña demasiado débil." }, valores };
    if (error.code === "user_already_exists") return { mensaje: "Ya existe una cuenta con ese correo. Inicia sesión.", valores };
    return { mensaje: "No se ha podido crear la cuenta. Inténtalo de nuevo.", valores };
  }
  // Si el proyecto exige confirmar el correo no hay sesión todavía.
  if (!data.session) {
    return { ok: true, mensaje: "Te hemos enviado un correo para confirmar tu cuenta. Ábrelo desde este dispositivo para continuar." };
  }
  redirect(siguiente);
}

export async function solicitarRecuperacion(_p: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const r = z.object({ email }).safeParse({ email: datos.get("email") });
  if (!r.success) return { errores: erroresDe(r.error.issues), valores: { email: String(datos.get("email") ?? "") } };
  const sb = await clienteServidor();
  await sb.auth.resetPasswordForEmail(r.data.email, {
    redirectTo: `${SITE_URL}/auth/confirmar?siguiente=/restablecer`,
  });
  // Mismo mensaje exista o no la cuenta, para no revelar qué correos están registrados.
  return { ok: true, mensaje: "Si el correo está registrado, recibirás un enlace para crear una contraseña nueva." };
}

export async function restablecerContrasena(_p: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const r = z
    .object({ contrasena, repetir: z.string() })
    .refine((d) => d.contrasena === d.repetir, { message: "Las contraseñas no coinciden.", path: ["repetir"] })
    .safeParse({ contrasena: datos.get("contrasena"), repetir: datos.get("repetir") });
  if (!r.success) return { errores: erroresDe(r.error.issues) };
  const sb = await clienteServidor();
  const { error } = await sb.auth.updateUser({ password: r.data.contrasena });
  if (error) {
    return { mensaje: error.code === "same_password" ? "La contraseña nueva debe ser distinta." : "El enlace ha caducado. Solicita otro." };
  }
  redirect("/cuenta?aviso=contrasena");
}

export async function cerrarSesion() {
  const sb = await clienteServidor();
  await sb.auth.signOut();
  redirect("/");
}
