import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/supabase/entorno";
import { obtenerPistas } from "@/lib/datos/publico";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pistas = await obtenerPistas();
  const fijas = ["", "/reservar", "/pistas", "/precios", "/horarios", "/contacto"].map((ruta) => ({
    url: `${SITE_URL}${ruta}`,
    changeFrequency: "weekly" as const,
    priority: ruta === "" ? 1 : ruta === "/reservar" ? 0.9 : 0.7,
  }));
  return [...fijas, ...pistas.map((p) => ({ url: `${SITE_URL}/pistas/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.6 }))];
}
