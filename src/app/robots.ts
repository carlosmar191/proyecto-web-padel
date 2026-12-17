import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/supabase/entorno";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/cuenta", "/api", "/acceso", "/registro", "/recuperar", "/restablecer", "/auth"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
