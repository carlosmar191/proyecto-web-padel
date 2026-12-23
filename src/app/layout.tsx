import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Manrope } from "next/font/google";
import { SITE_URL } from "@/lib/supabase/entorno";
import { RegistroApp } from "@/components/app-instalable";
import "./globals.css";

const titulos = Barlow_Condensed({
  variable: "--fuente-titulos",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const texto = Manrope({
  variable: "--fuente-texto",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Club Pádel La Roda | Reserva de pistas de pádel en La Roda (Albacete)",
    template: "%s | Club Pádel La Roda",
  },
  description:
    "Club de pádel en La Roda, Albacete. Consulta disponibilidad y reserva pista de pádel online, horarios, tarifas y cómo llegar al Polígono El Salvador.",
  applicationName: "Club Pádel La Roda",
  keywords: ["pádel en La Roda", "alquiler de pistas de pádel en La Roda", "reservar pista de pádel en La Roda", "pádel Albacete"],
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Club Pádel La Roda",
  },
  formatDetection: { telephone: false },
  appleWebApp: { capable: true, title: "Pádel La Roda", statusBarStyle: "black" },
  icons: { apple: "/iconos/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0b0d0c",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${titulos.variable} ${texto.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-lima focus:px-4 focus:py-2 focus:text-fondo">
          Saltar al contenido
        </a>
        {children}
        <RegistroApp />
      </body>
    </html>
  );
}
