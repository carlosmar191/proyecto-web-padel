import { IconoWhatsapp, enlaceWhatsapp } from "@/components/whatsapp";
import type { Metadata } from "next";
import { MapPin, Phone, Mail, Navigation } from "lucide-react";
import { CabeceraPagina } from "@/components/cabecera-pagina";
import { FormularioContacto } from "./formulario";
import { enlaceTelefono } from "@/lib/formato";
import { obtenerConfiguracion } from "@/lib/datos/publico";

export const metadata: Metadata = {
  title: "Contacto y cómo llegar",
  description: "Contacta con Club Pádel La Roda: dirección en el Polígono El Salvador (La Roda, Albacete), teléfono y formulario.",
  alternates: { canonical: "/contacto" },
};

export default async function PaginaContacto() {
  const club = await obtenerConfiguracion();
  return (
    <>
      <CabeceraPagina etiqueta="Contacto" titulo="Hablemos">
        Escríbenos o llámanos. También puedes venir a vernos al club.
      </CabeceraPagina>
      <section className="contenedor grid gap-5 pt-12 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-5">
          <div className="tarjeta space-y-6 p-6 sm:p-8">
            <div className="flex gap-4">
              <MapPin className="mt-1 size-5 shrink-0 text-lima" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold tracking-[0.14em] text-texto-3 uppercase">Dirección</h2>
                <p className="mt-1">{club.direccion}</p>
                {club.indicaciones ? <p className="mt-2 text-sm text-texto-2">{club.indicaciones}</p> : null}
              </div>
            </div>
            {club.telefono ? (
              <div className="flex gap-4">
                <Phone className="mt-1 size-5 shrink-0 text-lima" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-semibold tracking-[0.14em] text-texto-3 uppercase">Teléfono</h2>
                  <a href={enlaceTelefono(club.telefono)} className="mt-1 block text-lg font-semibold hover:text-lima">
                    {club.telefono}
                  </a>
                </div>
              </div>
            ) : null}
            {club.email ? (
              <div className="flex gap-4">
                <Mail className="mt-1 size-5 shrink-0 text-lima" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-semibold tracking-[0.14em] text-texto-3 uppercase">Correo</h2>
                  <a href={`mailto:${club.email}`} className="mt-1 block hover:text-lima">{club.email}</a>
                </div>
              </div>
            ) : null}
            {club.whatsapp ? (
              <div className="flex gap-4">
                <IconoWhatsapp className="mt-1 size-5 shrink-0 text-[#25d366]" />
                <div>
                  <h2 className="text-sm font-semibold tracking-[0.14em] text-texto-3 uppercase">WhatsApp</h2>
                  <a href={enlaceWhatsapp(club.whatsapp)} target="_blank" rel="noopener noreferrer" className="mt-1 block text-lg font-semibold hover:text-lima">
                    Escríbenos por WhatsApp
                  </a>
                </div>
              </div>
            ) : null}
            {club.google_maps_url ? (
              <a href={club.google_maps_url} target="_blank" rel="noopener noreferrer" className="boton boton-primario w-full">
                <Navigation className="size-4" aria-hidden="true" /> Cómo llegar con Google Maps
              </a>
            ) : null}
          </div>
        </div>
        <div>
          <h2 className="sr-only">Formulario de contacto</h2>
          <FormularioContacto />
        </div>
      </section>
    </>
  );
}
