import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Refresca la sesión de Supabase en cada petición y hace una comprobación
 * optimista de acceso. La autorización real la hacen las páginas y la RLS.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clave) return NextResponse.next();

  let respuesta = NextResponse.next({ request });
  const sb = createServerClient(url, clave, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista, cabeceras) => {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
        Object.entries(cabeceras ?? {}).forEach(([k, v]) => respuesta.headers.set(k, v));
      },
    },
  });

  const { data } = await sb.auth.getClaims();
  const conectado = Boolean(data?.claims?.sub);
  const ruta = request.nextUrl.pathname;

  if (!conectado && (ruta.startsWith("/cuenta") || ruta.startsWith("/admin"))) {
    const destino = request.nextUrl.clone();
    destino.pathname = "/acceso";
    destino.search = `?siguiente=${encodeURIComponent(ruta + request.nextUrl.search)}`;
    return NextResponse.redirect(destino);
  }
  return respuesta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|robots.txt|sitemap.xml|sw.js|offline.html|manifest.webmanifest|iconos/|.*\\.(?:png|jpg|jpeg|webp|avif|svg)$).*)"],
};
