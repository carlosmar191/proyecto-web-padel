import { LoaderCircle } from "lucide-react";

export function Campo({
  id, etiqueta, error, ayuda, children,
}: { id: string; etiqueta: string; error?: string; ayuda?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">{etiqueta}</label>
      {children}
      {ayuda && !error ? <p className="text-xs text-texto-3">{ayuda}</p> : null}
      {error ? <p id={`${id}-error`} className="text-sm text-peligro">{error}</p> : null}
    </div>
  );
}

/** Props de accesibilidad de un input según su error */
export function a11y(id: string, error?: string) {
  return { id, name: id, "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-error` : undefined };
}

export function BotonEnviar({ enviando, children, textoEnviando = "Un momento…", className = "" }: {
  enviando: boolean; children: React.ReactNode; textoEnviando?: string; className?: string;
}) {
  return (
    <button type="submit" disabled={enviando} className={`boton boton-primario w-full ${className}`}>
      {enviando ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
      {enviando ? textoEnviando : children}
    </button>
  );
}

export function Alerta({ tipo = "error", children }: { tipo?: "error" | "ok" | "info"; children: React.ReactNode }) {
  const clases = {
    error: "border-peligro/30 bg-peligro/10 text-peligro",
    ok: "border-lima/30 bg-lima/10 text-lima",
    info: "border-info/30 bg-info/10 text-info",
  }[tipo];
  return (
    <p role={tipo === "error" ? "alert" : "status"} className={`rounded-xl border p-3 text-sm ${clases}`}>
      {children}
    </p>
  );
}

export function TarjetaAuth({ titulo, subtitulo, children }: { titulo: string; subtitulo?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="contenedor flex justify-center py-12 md:py-20">
      <div className="w-full max-w-md animate-entrada">
        <h1 className="font-display text-5xl leading-none font-extrabold uppercase">{titulo}</h1>
        {subtitulo ? <div className="mt-3 text-texto-2">{subtitulo}</div> : null}
        <div className="tarjeta mt-8 p-6 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
