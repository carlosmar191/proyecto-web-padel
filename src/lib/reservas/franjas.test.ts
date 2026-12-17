import { describe, expect, it } from "vitest";
import { construirRejilla, horaMadrid, puedeEmpezar, sumarDias, fechaHoraMadrid, type Disponibilidad } from "./franjas";

const base: Disponibilidad = {
  fecha: "2027-01-12",
  zona_horaria: "Europe/Madrid",
  ahora: "2027-01-12T09:15:00+01:00",
  reservas_habilitadas: true,
  duraciones_permitidas: [60, 90],
  intervalo_inicio_minutos: 30,
  antelacion_minima_minutos: 0,
  pistas: [
    {
      id: "a", nombre: "Pista 1", slug: "pista-1", estado: "activa",
      apertura: [{ inicio: "2027-01-12T09:00:00+01:00", fin: "2027-01-12T12:00:00+01:00" }],
      ocupado: [{ inicio: "2027-01-12T10:00:00+01:00", fin: "2027-01-12T11:00:00+01:00" }],
      bloqueado: [{ inicio: "2027-01-12T11:30:00+01:00", fin: "2027-01-12T12:00:00+01:00", tipo: "mantenimiento" }],
    },
    {
      id: "b", nombre: "Pista 2", slug: "pista-2", estado: "mantenimiento",
      apertura: [{ inicio: "2027-01-12T09:00:00+01:00", fin: "2027-01-12T10:00:00+01:00" }],
      ocupado: [], bloqueado: [],
    },
  ],
};

describe("rejilla de disponibilidad", () => {
  const r = construirRejilla(base);
  const estados = (i: number) => r.pistas[i].celdas.map((c) => c.estado);

  it("cubre de la primera apertura al último cierre en pasos del intervalo", () => {
    expect(r.horas.map(horaMadrid)).toEqual(["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"]);
  });
  it("marca pasadas, reservadas y bloqueadas", () => {
    expect(estados(0)).toEqual(["pasada", "libre", "reservada", "reservada", "libre", "bloqueada"]);
  });
  it("marca mantenimiento y horas fuera de horario", () => {
    expect(estados(1)).toEqual(["mantenimiento", "mantenimiento", "cerrada", "cerrada", "cerrada", "cerrada"]);
  });
  it("solo permite empezar si caben todas las franjas libres", () => {
    const c = r.pistas[0].celdas;
    expect(puedeEmpezar(c, 1, 30, 30)).toBe(true);
    expect(puedeEmpezar(c, 1, 60, 30)).toBe(false); // choca con la reserva de las 10:00
    expect(puedeEmpezar(c, 4, 60, 30)).toBe(false); // choca con el bloqueo de las 11:30
    expect(puedeEmpezar(c, 4, 30, 30)).toBe(true);
  });
  it("suma días sin problemas de horario de verano", () => {
    expect(sumarDias("2027-03-27", 1)).toBe("2027-03-28");
    expect(sumarDias("2027-03-28", 1)).toBe("2027-03-29");
  });
});

import { instanteMadrid, lunesDe } from "./franjas";
describe("fechas de Madrid", () => {
  it("convierte hora local a instante en invierno y verano", () => {
    expect(instanteMadrid("2027-01-15", "10:00").toISOString()).toBe("2027-01-15T09:00:00.000Z");
    expect(instanteMadrid("2027-07-15", "10:00").toISOString()).toBe("2027-07-15T08:00:00.000Z");
    expect(instanteMadrid("2027-01-15").toISOString()).toBe("2027-01-14T23:00:00.000Z");
  });
  it("calcula el lunes de la semana", () => {
    expect(lunesDe("2026-12-17")).toBe("2026-12-14");
    expect(lunesDe("2026-12-20")).toBe("2026-12-14");
    expect(lunesDe("2026-12-21")).toBe("2026-12-21");
  });
});

describe("fechaHoraMadrid", () => {
  it("convierte UTC a hora de Madrid (invierno y verano)", () => {
    expect(fechaHoraMadrid("2026-12-31T23:30:00Z")).toBe("2027-01-01T00:30");
    expect(fechaHoraMadrid("2026-07-01T10:00:00Z")).toBe("2026-07-01T12:00");
  });
});
