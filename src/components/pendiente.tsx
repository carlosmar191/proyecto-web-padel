import { Clock3 } from "lucide-react";

/** Estado vacío honesto para datos que el club aún no ha confirmado. */
export function Pendiente({ titulo, children }: { titulo: string; children?: React.ReactNode }) {
  return (
    <div className="tarjeta flex flex-col items-start gap-3 p-6 sm:p-8">
      <span className="grid size-11 place-items-center rounded-full border border-borde-fuerte text-lima">
        <Clock3 className="size-5" aria-hidden="true" />
      </span>
      <h3 className="text-xl font-bold uppercase">{titulo}</h3>
      {children ? <div className="max-w-prose text-texto-2">{children}</div> : null}
    </div>
  );
}
