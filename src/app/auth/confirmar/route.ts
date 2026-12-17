import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { clienteServidor, rutaSegura } from "@/lib/supabase/servidor";

/** Destino de los enlaces de correo de Supabase (confirmación y recuperación). */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const siguiente = rutaSegura(sp.get("siguiente"));
  const sb = await clienteServidor();

  const code = sp.get("code");
  const tokenHash = sp.get("token_hash");
  const tipo = sp.get("type") as EmailOtpType | null;

  const { error } = code
    ? await sb.auth.exchangeCodeForSession(code)
    : tokenHash && tipo
      ? await sb.auth.verifyOtp({ token_hash: tokenHash, type: tipo })
      : { error: new Error("enlace") };

  const destino = request.nextUrl.clone();
  destino.search = "";
  if (error) {
    destino.pathname = "/acceso";
    destino.searchParams.set("aviso", "enlace");
  } else {
    const [ruta, query] = siguiente.split("?");
    destino.pathname = ruta;
    if (query) destino.search = `?${query}`;
  }
  return NextResponse.redirect(destino);
}
