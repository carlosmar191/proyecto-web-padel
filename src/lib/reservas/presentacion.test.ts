import { describe, expect, it } from "vitest";
import { cancelablePorCliente, formatearFranja, minutosEntre } from "./presentacion";

describe("presentación de reservas", () => {
  const ahora = new Date("2027-01-10T10:00:00Z").getTime();
  it("respeta la política de cancelación", () => {
    expect(cancelablePorCliente({ estado: "confirmada", inicio: "2027-01-11T10:00:00Z" }, 24, ahora)).toBe(true);
    expect(cancelablePorCliente({ estado: "confirmada", inicio: "2027-01-11T09:59:00Z" }, 24, ahora)).toBe(false);
    expect(cancelablePorCliente({ estado: "confirmada", inicio: "2027-01-20T10:00:00Z" }, null, ahora)).toBe(false);
    expect(cancelablePorCliente({ estado: "cancelada", inicio: "2027-01-20T10:00:00Z" }, 1, ahora)).toBe(false);
  });
  it("formatea en hora de Madrid", () => {
    expect(formatearFranja("2027-07-01T16:00:00Z", "2027-07-01T17:30:00Z")).toBe("18:00–19:30");
    expect(minutosEntre("2027-07-01T16:00:00Z", "2027-07-01T17:30:00Z")).toBe(90);
  });
});
