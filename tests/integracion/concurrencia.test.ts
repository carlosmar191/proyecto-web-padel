/**
 * Prueba de concurrencia real contra Supabase local (`npx supabase start`).
 * Varios clientes intentan reservar la misma pista y hora a la vez por la API:
 * solo uno debe conseguirlo.
 */
import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
const publicable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const secreta = process.env.SUPABASE_SECRET_KEY!;
const admin = createClient(url, secreta, { auth: { persistSession: false } });

const N = 8;
const sufijo = Date.now();
const usuarios: string[] = [];
let pistaId = "";

function inicioPrueba() {
  // Pasado mañana a las 12:00 hora de Madrid
  const fecha = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(
    new Date(Date.now() + 2 * 86400000),
  );
  return `${fecha}T12:00:00+01:00`;
}

beforeAll(async () => {
  const { data: pista, error } = await admin
    .from("pistas")
    .insert({ nombre: `Pista concurrencia ${sufijo}`, slug: `concurrencia-${sufijo}` })
    .select("id")
    .single();
  if (error) throw error;
  pistaId = pista.id;
  for (let d = 1; d <= 7; d++) {
    await admin.from("horarios_apertura").insert({ pista_id: pistaId, dia_semana: d, hora_apertura: "08:00", hora_cierre: "23:00" });
  }
  await admin.from("reglas_precios").insert({ nombre: `Prueba ${sufijo}`, pista_id: pistaId, precio_centimos: 100, prioridad: 100 });
  await admin.from("configuracion_club").update({ reservas_habilitadas: true }).eq("id", 1);
  for (let i = 0; i < N; i++) {
    const { data, error: e } = await admin.auth.admin.createUser({
      email: `concurrencia${i}-${sufijo}@test.local`,
      password: `Prueba-${sufijo}-${i}`,
      email_confirm: true,
    });
    if (e) throw e;
    usuarios.push(data.user.id);
  }
});

afterAll(async () => {
  await admin.from("reservas").update({ estado: "cancelada" }).eq("pista_id", pistaId);
  await admin.from("pistas").update({ estado: "inactiva" }).eq("id", pistaId);
  await admin.from("reglas_precios").delete().eq("pista_id", pistaId);
});

describe("reservas simultáneas", () => {
  it("solo una de N peticiones simultáneas consigue la misma franja", async () => {
    const clientes = await Promise.all(
      usuarios.map(async (_, i) => {
        const c = createClient(url, publicable, { auth: { persistSession: false } });
        const { error } = await c.auth.signInWithPassword({
          email: `concurrencia${i}-${sufijo}@test.local`,
          password: `Prueba-${sufijo}-${i}`,
        });
        if (error) throw error;
        return c;
      }),
    );
    const inicio = inicioPrueba();
    const resultados = await Promise.all(
      clientes.map((c) => c.rpc("crear_reserva", { p_pista: pistaId, p_inicio: inicio, p_duracion: 60 })),
    );
    const exitos = resultados.filter((r) => !r.error);
    const fallos = resultados.filter((r) => r.error);
    expect(exitos).toHaveLength(1);
    expect(fallos.every((r) => r.error!.message === "FRANJA_OCUPADA")).toBe(true);
  });
});
