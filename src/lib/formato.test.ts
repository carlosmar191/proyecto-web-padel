import { describe, expect, it } from "vitest";
import { describirDias, enlaceTelefono, formatearDuracion, formatearPrecio } from "./formato";
import { enlaceWhatsapp } from "@/components/whatsapp";

describe("formato", () => {
  it("precios en euros", () => {
    expect(formatearPrecio(1400).replace(/\s/g, " ")).toBe("14,00 €");
  });
  it("duraciones", () => {
    expect(formatearDuracion(90)).toBe("1 h 30 min");
    expect(formatearDuracion(60)).toBe("1 h");
  });
  it("agrupa días consecutivos", () => {
    expect(describirDias([1, 2, 3, 4, 5])).toBe("Lunes a viernes");
    expect(describirDias([1, 2, 3, 4, 5, 6, 7])).toBe("Todos los días");
    expect(describirDias([6, 1])).toBe("Lunes, Sábado");
  });
  it("teléfono clicable", () => {
    expect(enlaceTelefono("+34 650 44 44 49")).toBe("tel:+34650444449");
  });
});

describe("enlaceWhatsapp", () => {
  it("añade el prefijo de España a un número de 9 cifras", () => {
    expect(enlaceWhatsapp("650 44 44 49", "Hola")).toBe("https://wa.me/34650444449?text=Hola");
    expect(enlaceWhatsapp("+34 650444449", "Hola")).toBe("https://wa.me/34650444449?text=Hola");
  });
});
