export function CabeceraPagina({ etiqueta, titulo, children }: { etiqueta: string; titulo: string; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b border-borde">
      <div className="pointer-events-none absolute -top-32 right-0 h-72 w-[40rem] rounded-full bg-lima/10 blur-[100px]" aria-hidden="true" />
      <div className="contenedor relative animate-entrada py-12 md:py-20">
        <p className="etiqueta mb-4">{etiqueta}</p>
        <h1 className="font-display text-[clamp(2.8rem,9vw,5.5rem)] leading-[0.9] font-extrabold uppercase">{titulo}</h1>
        {children ? <div className="mt-5 max-w-2xl text-lg text-texto-2">{children}</div> : null}
      </div>
    </header>
  );
}
