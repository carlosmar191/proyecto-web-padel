import Link from "next/link";

export default function NoEncontrada() {
  return (
    <main id="contenido" className="contenedor grid flex-1 place-items-center py-24 text-center">
      <div>
        <p className="font-display text-[8rem] leading-none font-extrabold text-lima">404</p>
        <h1 className="mt-2 text-3xl font-bold uppercase">Bola fuera</h1>
        <p className="mt-3 text-texto-2">La página que buscas no existe o se ha movido.</p>
        <Link href="/" className="boton boton-primario mt-8">Volver al inicio</Link>
      </div>
    </main>
  );
}
