import { FlaskConical } from "lucide-react";

export function AvisoDemo() {
  return (
    <aside aria-label="Aviso de demostración" className="border-b border-aviso/30 bg-aviso/10 text-aviso">
      <p className="contenedor flex items-center gap-2 py-2 text-xs sm:text-sm">
        <FlaskConical className="size-4 shrink-0" aria-hidden="true" />
        <span>
          <strong className="font-semibold">Versión de demostración.</strong> Pistas, horarios y precios de prueba: no son datos oficiales del club.
        </span>
      </p>
    </aside>
  );
}

export function AvisoSinConexion() {
  return (
    <aside aria-label="Aviso de configuración" className="border-b border-info/30 bg-info/10 text-info">
      <p className="contenedor py-2 text-xs sm:text-sm">
        Base de datos pendiente de conectar: la web muestra solo la información confirmada.
      </p>
    </aside>
  );
}
