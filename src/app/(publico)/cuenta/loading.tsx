export default function Cargando() {
  return (
    <div className="contenedor space-y-6 pt-10" role="status" aria-label="Cargando tu cuenta">
      <div className="esqueleto h-12 w-64" />
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="esqueleto h-24" />)}</div>
        <div className="esqueleto h-72" />
      </div>
    </div>
  );
}
