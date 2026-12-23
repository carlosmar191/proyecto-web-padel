import type { MetadataRoute } from "next";

/** La web se puede instalar en el móvil como una app (icono propio y pantalla completa). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Club Pádel La Roda",
    short_name: "Pádel La Roda",
    description: "Reserva tu pista de pádel en La Roda en pocos segundos.",
    lang: "es",
    dir: "ltr",
    start_url: "/?origen=app",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#0b0d0c",
    theme_color: "#0b0d0c",
    categories: ["sports", "lifestyle"],
    icons: [
      { src: "/iconos/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/iconos/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/iconos/icono-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Reservar pista", short_name: "Reservar", url: "/reservar?origen=app", icons: [{ src: "/iconos/icono-192.png", sizes: "192x192" }] },
      { name: "Mis reservas", short_name: "Mis reservas", url: "/cuenta?origen=app", icons: [{ src: "/iconos/icono-192.png", sizes: "192x192" }] },
      { name: "Panel del club", short_name: "Panel", url: "/admin?origen=app", icons: [{ src: "/iconos/icono-192.png", sizes: "192x192" }] },
    ],
  };
}
