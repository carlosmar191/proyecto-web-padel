import { SITE_URL } from "@/lib/supabase/entorno";
import type { Configuracion } from "@/lib/datos/publico";

/**
 * JSON-LD de negocio local. Solo incluye datos verificados: el teléfono se omite
 * mientras el club no lo confirme desde administración.
 */
export function DatosEstructurados({ club }: { club: Configuracion }) {
  const datos = {
    "@context": "https://schema.org",
    "@type": "SportsActivityLocation",
    name: club.nombre,
    url: SITE_URL,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Polígono Industrial El Salvador, Av. Quinta, Parcela 43 s/n",
      postalCode: "02630",
      addressLocality: "La Roda",
      addressRegion: "Albacete",
      addressCountry: "ES",
    },
    ...(club.telefono && club.telefono_confirmado ? { telephone: club.telefono } : {}),
    ...(club.email ? { email: club.email } : {}),
    ...(club.latitud && club.longitud
      ? { geo: { "@type": "GeoCoordinates", latitude: club.latitud, longitude: club.longitud } }
      : {}),
    ...(club.google_maps_url ? { hasMap: club.google_maps_url } : {}),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }}
    />
  );
}
