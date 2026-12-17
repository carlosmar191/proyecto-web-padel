import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/supabase/entorno";
import { obtenerNoticias, obtenerPistas } from "@/lib/datos/publico";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pistas, noticias] = await Promise.all([obtenerPistas(), obtenerNoticias(100)]);
  const fijas = ["", "/reservar", "/pistas", "/precios", "/horarios", "/noticias", "/contacto"].map((ruta) => ({
    url: `${SITE_URL}${ruta}`,
    changeFrequency: "weekly" as const,
    priority: ruta === "" ? 1 : ruta === "/reservar" ? 0.9 : 0.7,
  }));
  return [...fijas, ...pistas.map((p) => ({ url: `${SITE_URL}/pistas/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...noticias.map((n) => ({ url: `${SITE_URL}/noticias/${n.slug}`, lastModified: n.actualizado_en, changeFrequency: "monthly" as const, priority: 0.5 }))];
}
