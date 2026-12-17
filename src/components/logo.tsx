/** Marca gráfica: pala estilizada con la pelota en lima. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <rect x="1" y="1" width="38" height="38" rx="11" fill="#131715" stroke="#36403a" />
        <path d="M12 26.5 20.5 18" stroke="#f4f6f4" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="23.5" cy="15" rx="7" ry="7.6" transform="rotate(45 23.5 15)" fill="none" stroke="#f4f6f4" strokeWidth="2.6" />
        <circle cx="21.2" cy="13.2" r="1" fill="#f4f6f4" />
        <circle cx="25.4" cy="13.4" r="1" fill="#f4f6f4" />
        <circle cx="23.3" cy="17" r="1" fill="#f4f6f4" />
        <circle cx="12" cy="13" r="3.4" fill="#c6f432" />
      </svg>
      <span className="font-display leading-none uppercase">
        <span className="block text-[0.62rem] font-semibold tracking-[0.3em] text-texto-2">Club Pádel</span>{" "}
        <span className="block text-xl font-extrabold tracking-wide">La Roda</span>
      </span>
    </span>
  );
}
