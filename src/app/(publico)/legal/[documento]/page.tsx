import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertTriangle } from "lucide-react";
import { CabeceraPagina } from "@/components/cabecera-pagina";
import { obtenerConfiguracion } from "@/lib/datos/publico";

/**
 * Borradores de textos legales. NO constituyen asesoramiento jurídico: el
 * responsable del club debe revisarlos y completar los datos marcados como pendientes.
 */
const DOCUMENTOS = {
  "aviso-legal": {
    titulo: "Aviso legal",
    secciones: [
      ["Titular del sitio web", "Titular: [pendiente: razón social]. NIF/CIF: [pendiente]. Domicilio: {direccion}. Contacto: {telefono}."],
      ["Objeto", "Este sitio web informa sobre las instalaciones y servicios del club y permite consultar disponibilidad y reservar pistas."],
      ["Responsabilidad", "El titular procura que la información publicada sea correcta y esté actualizada, pero horarios, tarifas y disponibilidad pueden cambiar."],
      ["Propiedad intelectual", "Los contenidos, marcas y diseño del sitio pertenecen a su titular o a terceros que han autorizado su uso."],
    ],
  },
  privacidad: {
    titulo: "Política de privacidad",
    secciones: [
      ["Responsable del tratamiento", "[pendiente: razón social y NIF], {direccion}. Contacto: {telefono}."],
      ["Datos que tratamos", "Datos de cuenta (nombre, apellidos, correo y teléfono), reservas realizadas y mensajes enviados mediante el formulario de contacto."],
      ["Finalidades", "Gestionar tu cuenta y tus reservas, responder a tus consultas y enviarte avisos sobre tus reservas. Comunicaciones comerciales solo si las aceptas expresamente."],
      ["Base jurídica", "Ejecución del servicio de reserva solicitado, consentimiento para comunicaciones comerciales e interés legítimo para la seguridad del servicio. [pendiente de revisión]"],
      ["Conservación", "[pendiente: plazos de conservación definidos por el responsable]."],
      ["Encargados del tratamiento", "Alojamiento y base de datos (Supabase, Vercel) y, cuando se configure, envío de correo (Resend). [pendiente de revisión: ubicación de servidores y garantías]"],
      ["Derechos", "Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo al club, y reclamar ante la Agencia Española de Protección de Datos (aepd.es)."],
    ],
  },
  cookies: {
    titulo: "Política de cookies",
    secciones: [
      ["Qué cookies usamos", "Este sitio solo utiliza cookies técnicas necesarias para mantener tu sesión iniciada y para el funcionamiento de la reserva. No se usan cookies de analítica ni de publicidad."],
      ["Cómo gestionarlas", "Puedes eliminar las cookies desde la configuración de tu navegador; si lo haces tendrás que volver a iniciar sesión."],
      ["Cambios", "Si en el futuro se añaden cookies no necesarias, se pedirá tu consentimiento previo. [pendiente de revisión]"],
    ],
  },
  "condiciones-reserva": {
    titulo: "Condiciones de reserva",
    secciones: [
      ["Reservas", "Las reservas se realizan para una pista, fecha, hora y duración concretas. El precio se muestra antes de confirmar y se calcula con las tarifas vigentes."],
      ["Cancelaciones", "{cancelacion}"],
      ["Pago", "El pago se realiza en el club. [pendiente: el club debe confirmar formas de pago]. El pago online se habilitará en una fase posterior."],
      ["Uso de las instalaciones", "[pendiente: normas de uso del club]."],
    ],
  },
} as const;

type Clave = keyof typeof DOCUMENTOS;

export function generateStaticParams() {
  return Object.keys(DOCUMENTOS).map((documento) => ({ documento }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[documento]">): Promise<Metadata> {
  const { documento } = await params;
  const doc = DOCUMENTOS[documento as Clave];
  return doc ? { title: doc.titulo, robots: { index: false } } : {};
}

async function ContenidoPaginaLegal({ params }: PageProps<"/legal/[documento]">) {
  const { documento } = await params;
  const doc = DOCUMENTOS[documento as Clave];
  if (!doc) notFound();
  const club = await obtenerConfiguracion();
  const cancelacion =
    club.horas_minimas_cancelacion === null
      ? "[pendiente: política de cancelación]. Mientras no se configure, las cancelaciones se gestionan contactando con el club."
      : `Puedes cancelar tu reserva desde tu cuenta hasta ${club.horas_minimas_cancelacion} horas antes del inicio. Pasado ese plazo, contacta con el club.`;
  const rellenar = (t: string) =>
    t.replace("{direccion}", club.direccion).replace("{telefono}", club.telefono ?? "[pendiente]").replace("{cancelacion}", cancelacion);

  return (
    <>
      <CabeceraPagina etiqueta="Legal" titulo={doc.titulo} />
      <article className="contenedor max-w-3xl pt-10">
        <p className="mb-8 flex gap-3 rounded-2xl border border-aviso/30 bg-aviso/10 p-4 text-sm text-aviso">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Borrador pendiente de revisión por el responsable del club. Los apartados marcados como [pendiente] deben completarse antes de publicar la web.
        </p>
        <div className="space-y-8">
          {club.texto_condiciones_reserva && documento === "condiciones-reserva" ? (
            <div className="whitespace-pre-line text-texto-2">{club.texto_condiciones_reserva}</div>
          ) : (
            doc.secciones.map(([titulo, texto]) => (
              <section key={titulo}>
                <h2 className="mb-2 text-2xl font-bold uppercase">{titulo}</h2>
                <p className="text-texto-2">{rellenar(texto)}</p>
              </section>
            ))
          )}
        </div>
      </article>
    </>
  );
}

export default function PaginaLegal(props: PageProps<"/legal/[documento]">) {
  return (
    <Suspense fallback={<div className="contenedor pt-12"><div className="tarjeta h-96 animate-pulse" /></div>}>
      <ContenidoPaginaLegal {...props} />
    </Suspense>
  );
}
