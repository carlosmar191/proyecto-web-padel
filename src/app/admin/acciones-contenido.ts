"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clienteStaff } from "@/lib/admin/guardia";
import { ETIQUETAS } from "@/lib/datos/publico";
import { instanteMadrid } from "@/lib/reservas/franjas";
import type { EstadoAdmin } from "./acciones-reservas";

const REVISA = "Revisa los campos marcados.";
function errores(issues: z.core.$ZodIssue[]) {
  const e: Record<string, string> = {};
  for (const i of issues) e[String(i.path[0])] ??= i.message;
  return { errores: e, mensaje: REVISA };
}
const leer = (d: FormData, campos: string[]) => Object.fromEntries(campos.map((k) => [k, d.get(k) ?? ""]));
const slugDe = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];

// ---------------- Noticias (staff) ----------------
export async function guardarNoticia(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const r = z.object({
    id: z.string(),
    titulo: z.string().trim().min(3, "Escribe un título (mín. 3 caracteres).").max(160),
    resumen: z.string().trim().max(300, "Máximo 300 caracteres."),
    texto: z.string().trim().min(1, "Escribe el texto de la noticia.").max(20000),
    categoria: z.enum(["noticia", "torneo", "evento", "promocion", "anuncio", "horario"]),
    estado: z.enum(["borrador", "publicada", "archivada"]),
    publicada_en: z.string().regex(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})?$/, "Fecha no válida."),
  }).safeParse(leer(datos, ["id", "titulo", "resumen", "texto", "categoria", "estado", "publicada_en"]));
  if (!r.success) return errores(r.error.issues);
  const d = r.data;

  const archivo = datos.get("imagen");
  const hayImagen = archivo instanceof File && archivo.size > 0;
  if (hayImagen && !TIPOS_IMAGEN.includes(archivo.type)) return { errores: { imagen: "Formato no admitido (JPG, PNG o WebP)." }, mensaje: REVISA };
  if (hayImagen && archivo.size > 5 * 1024 * 1024) return { errores: { imagen: "La imagen supera 5 MB." }, mensaje: REVISA };

  const { sb, perfil } = await clienteStaff();
  const actual = d.id
    ? (await sb.from("noticias").select("slug, imagen_ruta, publicada_en").eq("id", d.id).single()).data
    : null;
  if (d.id && !actual) return { mensaje: "La noticia ya no existe." };

  let publicada_en: string | null = d.publicada_en
    ? instanteMadrid(d.publicada_en.slice(0, 10), d.publicada_en.slice(11, 16)).toISOString()
    : (actual?.publicada_en ?? null);
  if (d.estado === "publicada" && !publicada_en) publicada_en = new Date().toISOString();

  let imagen_ruta = actual?.imagen_ruta ?? null;
  if (datos.get("quitar_imagen") === "on") imagen_ruta = null;
  if (hayImagen) {
    const ext = archivo.type.split("/")[1].replace("jpeg", "jpg");
    const ruta = `${crypto.randomUUID()}.${ext}`;
    const { error } = await sb.storage.from("noticias").upload(ruta, archivo, { contentType: archivo.type, upsert: false });
    if (error) return { errores: { imagen: "No se ha podido subir la imagen." }, mensaje: REVISA };
    imagen_ruta = ruta;
  }

  const fila = {
    titulo: d.titulo,
    resumen: d.resumen || null,
    contenido: d.texto,
    categoria: d.categoria,
    estado: d.estado,
    publicada_en,
    imagen_ruta,
  };

  let error;
  if (d.id) {
    ({ error } = await sb.from("noticias").update(fila).eq("id", d.id));
  } else {
    // Slug único a partir del título: titulo, titulo-2, titulo-3…
    const base = slugDe(d.titulo) || "noticia";
    const { data: usados } = await sb.from("noticias").select("slug").like("slug", `${base}%`);
    const set = new Set(usados?.map((u) => u.slug));
    let slug = base;
    for (let n = 2; set.has(slug); n++) slug = `${base}-${n}`;
    ({ error } = await sb.from("noticias").insert({ ...fila, slug, autor_id: perfil.id }));
  }
  if (error) return { mensaje: "No se ha podido guardar la noticia." };
  if (actual?.imagen_ruta && actual.imagen_ruta !== imagen_ruta) await sb.storage.from("noticias").remove([actual.imagen_ruta]);
  updateTag(ETIQUETAS.noticias);
  redirect("/admin/noticias?ok=1");
}

export async function borrarNoticia(datos: FormData) {
  const id = z.uuid().safeParse(datos.get("id"));
  if (!id.success) return;
  const { sb } = await clienteStaff();
  const { data } = await sb.from("noticias").delete().eq("id", id.data).select("imagen_ruta").single();
  if (data?.imagen_ruta) await sb.storage.from("noticias").remove([data.imagen_ruta]);
  updateTag(ETIQUETAS.noticias);
}

// ---------------- Promociones (solo administrador) ----------------
export async function guardarPromocion(_p: EstadoAdmin, datos: FormData): Promise<EstadoAdmin> {
  const entero = (msg: string) => z.string().trim().regex(/^\d{0,5}$/, msg);
  const r = z.object({
    id: z.string(),
    codigo: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,30}$/, "De 3 a 30 letras, números, - o _ (sin espacios)."),
    descripcion: z.string().trim().max(300),
    tipo: z.enum(["porcentaje", "importe_fijo"]),
    valor: z.string().trim().regex(/^\d+([.,]\d{1,2})?$/, "Valor no válido."),
    vigente_desde: z.string(),
    vigente_hasta: z.string(),
    usos_maximos: entero("Número no válido."),
    usos_por_cliente: entero("Número no válido."),
  }).safeParse(leer(datos, ["id", "codigo", "descripcion", "tipo", "valor", "vigente_desde", "vigente_hasta", "usos_maximos", "usos_por_cliente"]));
  if (!r.success) return errores(r.error.issues);
  const d = r.data;
  const numero = Number(d.valor.replace(",", "."));
  const valor = d.tipo === "porcentaje" ? Math.round(numero) : Math.round(numero * 100);
  if (valor <= 0 || (d.tipo === "porcentaje" && valor > 100)) {
    return { errores: { valor: d.tipo === "porcentaje" ? "Entre 1 y 100 %." : "Debe ser mayor que 0." }, mensaje: REVISA };
  }
  if (d.vigente_desde && d.vigente_hasta && d.vigente_hasta < d.vigente_desde) {
    return { errores: { vigente_hasta: "Debe ser posterior al inicio." }, mensaje: REVISA };
  }
  const fila = {
    codigo: d.codigo,
    descripcion: d.descripcion || null,
    tipo: d.tipo,
    valor,
    // Fechas del club (Madrid): desde el inicio del primer día hasta el final del último.
    vigente_desde: d.vigente_desde ? instanteMadrid(d.vigente_desde, "00:00").toISOString() : null,
    vigente_hasta: d.vigente_hasta ? new Date(instanteMadrid(d.vigente_hasta, "00:00").getTime() + 86_400_000 - 1000).toISOString() : null,
    usos_maximos: d.usos_maximos ? Number(d.usos_maximos) || null : null,
    usos_por_cliente: d.usos_por_cliente ? Number(d.usos_por_cliente) || null : null,
    activa: datos.get("activa") === "on",
  };
  const { sb } = await clienteStaff("administrador");
  const { error } = d.id ? await sb.from("promociones").update(fila).eq("id", d.id) : await sb.from("promociones").insert(fila);
  if (error) return error.code === "23505" ? { errores: { codigo: "Ya existe un código igual." }, mensaje: REVISA } : { mensaje: "No se ha podido guardar." };
  redirect("/admin/promociones?ok=1");
}

export async function alternarPromocion(datos: FormData) {
  const id = z.uuid().safeParse(datos.get("id"));
  if (!id.success) return;
  const { sb } = await clienteStaff("administrador");
  await sb.from("promociones").update({ activa: datos.get("activa") === "1" }).eq("id", id.data);
  redirect("/admin/promociones");
}
