export function TituloAdmin({ titulo, children, acciones }: { titulo: string; children?: React.ReactNode; acciones?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="font-display text-4xl leading-none font-extrabold uppercase sm:text-5xl">{titulo}</h1>
        {children ? <div className="mt-2 text-texto-2">{children}</div> : null}
      </div>
      {acciones ? <div className="flex flex-wrap gap-2">{acciones}</div> : null}
    </div>
  );
}

export function Cifra({ etiqueta, valor, detalle }: { etiqueta: string; valor: React.ReactNode; detalle?: React.ReactNode }) {
  return (
    <div className="tarjeta p-5">
      <p className="text-sm text-texto-2">{etiqueta}</p>
      <p className="mt-2 font-display text-4xl leading-none font-extrabold tabular-nums">{valor}</p>
      {detalle ? <p className="mt-2 text-xs text-texto-3">{detalle}</p> : null}
    </div>
  );
}

export function Vacio({ children }: { children: React.ReactNode }) {
  return <p className="tarjeta p-6 text-center text-texto-2">{children}</p>;
}

export function EsqueletoPanel() {
  return (
    <div aria-label="Cargando" role="status" className="space-y-6">
      <div className="esqueleto h-10 w-56" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="esqueleto h-28" />)}
      </div>
      <div className="esqueleto h-80" />
    </div>
  );
}
