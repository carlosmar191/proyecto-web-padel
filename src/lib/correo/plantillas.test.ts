import { describe, expect, it } from "vitest";
import { componerAviso } from "./plantillas";

const base = {
  nombre: "Ana <b>",
  codigo: "LR-ABCDEF12",
  pista: "Pista 1",
  inicio: "2026-12-20T17:00:00Z",
  fin: "2026-12-20T18:30:00Z",
  precio_centimos: 2100,
  club: "Club Pádel La Roda",
  direccion: "La Roda",
  enlace: "https://ejemplo.test/cuenta/reservas/LR-ABCDEF12",
};

describe("componerAviso", () => {
  it("incluye los datos de la reserva en hora de Madrid", () => {
    const { asunto, texto } = componerAviso("reserva_confirmada", base);
    expect(asunto).toBe("Reserva confirmada · LR-ABCDEF12");
    expect(texto).toContain("18:00–19:30");
    expect(texto).toMatch(/21,00\s€/);
  });
  it("escapa el HTML de los datos del usuario", () => {
    const { html } = componerAviso("reserva_pendiente", base);
    expect(html).not.toContain("Ana <b>");
    expect(html).toContain("Ana &#60;b&#62;");
  });
  it("añade el motivo solo en cancelaciones", () => {
    expect(componerAviso("reserva_cancelada", { ...base, motivo: "Lluvia" }).texto).toContain("Motivo: Lluvia");
    expect(componerAviso("reserva_confirmada", { ...base, motivo: "Lluvia" }).texto).not.toContain("Motivo");
  });
});
