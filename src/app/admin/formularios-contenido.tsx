"use client";

import { useActionState } from "react";
import { guardarNoticia, guardarPromocion } from "./acciones-contenido";
import type { EstadoAdmin } from "./acciones-reservas";
import { Alerta, BotonEnviar, Campo, a11y } from "@/components/formulario";
import type { Tables } from "@/lib/supabase/tipos-bd";

export const CATEGORIAS_NOTICIA = {
  noticia: "Noticia",
  torneo: "Torneo",
  evento: "Evento",
  promocion: "Promoción",
  anuncio: "Anuncio",
  horario: "Horario",
} as const;

function Resultado({ r }: { r: EstadoAdmin }) {
  return r.mensaje ? <Alerta tipo={r.ok ? "ok" : "error"}>{r.mensaje}</Alerta> : null;
}

/** `publicadaLocal`: fecha de publicación en hora de Madrid (YYYY-MM-DDTHH:MM), calculada en el servidor. */
export function FormNoticia({ noticia, publicadaLocal, urlImagenActual }: {
  noticia?: Tables<"noticias">; publicadaLocal?: string; urlImagenActual?: string;
}) {
  const [r, accion, enviando] = useActionState<EstadoAdmin, FormData>(guardarNoticia, {});
  const e = r.errores ?? {};
  return (
    <form action={accion} className="space-y-4" noValidate>
      <input type="hidden" name="id" value={noticia?.id ?? ""} />
      <Campo id="titulo" etiqueta="Título" error={e.titulo}>
        <input {...a11y("titulo", e.titulo)} defaultValue={noticia?.titulo} maxLength={160} className="campo" />
      </Campo>
      <Campo id="resumen" etiqueta="Resumen (opcional)" error={e.resumen} ayuda="Una o dos frases. Se ve en el listado y en buscadores.">
        <textarea {...a11y("resumen", e.resumen)} rows={2} maxLength={300} defaultValue={noticia?.resumen ?? ""} className="campo" />
      </Campo>
      <Campo id="texto" etiqueta="Texto" error={e.texto} ayuda="Deja una línea en blanco para separar párrafos.">
        <textarea {...a11y("texto", e.texto)} rows={10} defaultValue={noticia?.contenido ?? ""} className="campo" />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo id="categoria" etiqueta="Categoría">
          <select id="categoria" name="categoria" defaultValue={noticia?.categoria ?? "noticia"} className="campo">
            {Object.entries(CATEGORIAS_NOTICIA).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </Campo>
        <Campo id="estado" etiqueta="Estado">
          <select id="estado" name="estado" defaultValue={noticia?.estado ?? "borrador"} className="campo">
            <option value="borrador">Borrador (no se ve)</option>
            <option value="publicada">Publicada</option>
            <option value="archivada">Archivada (no se ve)</option>
          </select>
        </Campo>
        <Campo id="publicada_en" etiqueta="Fecha de publicación" error={e.publicada_en} ayuda="Vacío = ahora. Una fecha futura la programa.">
          <input {...a11y("publicada_en", e.publicada_en)} type="datetime-local" defaultValue={publicadaLocal ?? ""} className="campo" />
        </Campo>
      </div>
      <Campo id="imagen" etiqueta="Imagen (opcional)" error={e.imagen} ayuda="JPG, PNG o WebP, máximo 5 MB.">
        <input {...a11y("imagen", e.imagen)} type="file" accept="image/jpeg,image/png,image/webp" className="campo file:mr-3 file:rounded-full file:border-0 file:bg-superficie-2 file:px-3 file:py-1 file:text-texto" />
      </Campo>
      {urlImagenActual ? (
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel */}
          <img src={urlImagenActual} alt="" className="h-16 w-24 rounded-lg object-cover" />
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="quitar_imagen" className="size-5 accent-lima" /> Quitar la imagen actual</label>
        </div>
      ) : null}
      <Resultado r={r} />
      <BotonEnviar enviando={enviando} className="sm:w-auto">{noticia ? "Guardar noticia" : "Crear noticia"}</BotonEnviar>
    </form>
  );
}

/** Fechas en YYYY-MM-DD (Madrid), calculadas en el servidor. */
export function FormPromocion({ promo, desde, hasta }: { promo?: Tables<"promociones">; desde?: string; hasta?: string }) {
  const [r, accion, enviando] = useActionState<EstadoAdmin, FormData>(guardarPromocion, {});
  const e = r.errores ?? {};
  const valor = promo ? (promo.tipo === "porcentaje" ? String(promo.valor) : (promo.valor / 100).toFixed(2).replace(".", ",")) : "";
  return (
    <form action={accion} className="space-y-4" noValidate>
      <input type="hidden" name="id" value={promo?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="codigo" etiqueta="Código" error={e.codigo} ayuda="Lo que escribe el cliente al reservar.">
          <input {...a11y("codigo", e.codigo)} defaultValue={promo?.codigo} maxLength={30} autoCapitalize="characters" placeholder="VERANO10" className="campo uppercase" />
        </Campo>
        <Campo id="descripcion" etiqueta="Descripción interna (opcional)">
          <input id="descripcion" name="descripcion" defaultValue={promo?.descripcion ?? ""} maxLength={300} className="campo" />
        </Campo>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="tipo" etiqueta="Tipo de descuento">
          <select id="tipo" name="tipo" defaultValue={promo?.tipo ?? "porcentaje"} className="campo">
            <option value="porcentaje">Porcentaje (%)</option>
            <option value="importe_fijo">Importe fijo (€)</option>
          </select>
        </Campo>
        <Campo id="valor" etiqueta="Descuento" error={e.valor} ayuda="10 = 10 % o 10 € según el tipo.">
          <input {...a11y("valor", e.valor)} inputMode="decimal" defaultValue={valor} className="campo" />
        </Campo>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <Campo id="vigente_desde" etiqueta="Válido desde"><input id="vigente_desde" name="vigente_desde" type="date" defaultValue={desde ?? ""} className="campo" /></Campo>
        <Campo id="vigente_hasta" etiqueta="Válido hasta" error={e.vigente_hasta}><input {...a11y("vigente_hasta", e.vigente_hasta)} type="date" defaultValue={hasta ?? ""} className="campo" /></Campo>
        <Campo id="usos_maximos" etiqueta="Usos en total" error={e.usos_maximos} ayuda="Vacío = sin límite."><input {...a11y("usos_maximos", e.usos_maximos)} inputMode="numeric" defaultValue={promo?.usos_maximos ?? ""} className="campo" /></Campo>
        <Campo id="usos_por_cliente" etiqueta="Usos por cliente" error={e.usos_por_cliente} ayuda="Vacío = sin límite."><input {...a11y("usos_por_cliente", e.usos_por_cliente)} inputMode="numeric" defaultValue={promo?.usos_por_cliente ?? ""} className="campo" /></Campo>
      </div>
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="activa" defaultChecked={promo?.activa ?? true} className="size-5 accent-lima" /> Activa</label>
      <Resultado r={r} />
      <BotonEnviar enviando={enviando} className="sm:w-auto">{promo ? "Guardar código" : "Crear código"}</BotonEnviar>
    </form>
  );
}
