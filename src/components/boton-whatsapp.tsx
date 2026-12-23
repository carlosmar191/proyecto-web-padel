"use client";

import { usePathname } from "next/navigation";

import { IconoWhatsapp, enlaceWhatsapp } from "./whatsapp";

export function BotonWhatsapp({ numero }: { numero: string }) {
  const ruta = usePathname();
  // En reservar y en la cuenta el botón flotante taparía la rejilla y los botones de acción.
  if (ruta.startsWith("/reservar") || ruta.startsWith("/cuenta")) return null;
  return (
    <a
      href={enlaceWhatsapp(numero)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir al club por WhatsApp"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 grid size-14 animate-entrada place-items-center rounded-full bg-[#25d366] text-white shadow-[0_12px_30px_-8px_rgb(37_211_102/0.7)] transition-transform hover:scale-105 active:scale-95 print:hidden"
    >
      <IconoWhatsapp className="size-7" />
    </a>
  );
}

