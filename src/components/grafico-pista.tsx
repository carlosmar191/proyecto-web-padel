/**
 * Ilustración vectorial de una pista de pádel vista en perspectiva.
 * Se usa mientras el club no sube fotografías reales (no son fotos de stock).
 */
export function GraficoPista({ className = "", numero }: { className?: string; numero?: number | null }) {
  return (
    <svg viewBox="0 0 400 260" className={className} role="img" aria-label={numero ? `Ilustración de la pista ${numero}` : "Ilustración de una pista de pádel"}>
      <defs>
        <linearGradient id="suelo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f2a22" />
          <stop offset="1" stopColor="#12241a" />
        </linearGradient>
        <radialGradient id="foco" cx="0.5" cy="0.1" r="0.8">
          <stop offset="0" stopColor="#c6f432" stopOpacity="0.22" />
          <stop offset="1" stopColor="#c6f432" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="260" fill="#0e1210" />
      <rect width="400" height="260" fill="url(#foco)" />
      {/* suelo en perspectiva */}
      <polygon points="120,40 280,40 372,236 28,236" fill="url(#suelo)" stroke="#2f3a33" />
      {/* cristales del fondo */}
      <polygon points="120,40 280,40 280,10 120,10" fill="#c6f432" fillOpacity="0.04" stroke="#c6f432" strokeOpacity="0.25" />
      {/* líneas */}
      <g stroke="#f4f6f4" strokeOpacity="0.85" strokeWidth="1.6" fill="none">
        <polygon points="120,40 280,40 372,236 28,236" />
        <line x1="200" y1="76" x2="200" y2="200" />
        <line x1="137" y1="76" x2="263" y2="76" />
        <line x1="77" y1="200" x2="323" y2="200" />
      </g>
      {/* red */}
      <line x1="72" y1="128" x2="328" y2="128" stroke="#c6f432" strokeWidth="3" />
      <line x1="72" y1="118" x2="328" y2="118" stroke="#c6f432" strokeOpacity="0.35" strokeWidth="1" />
      {/* pelota */}
      <circle cx="252" cy="96" r="6" fill="#c6f432" />
      <circle cx="252" cy="96" r="14" fill="#c6f432" opacity="0.12" />
      {numero ? (
        <text x="200" y="246" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="16" fill="#f4f6f4" opacity="0.5" letterSpacing="4">
          PISTA {numero}
        </text>
      ) : null}
    </svg>
  );
}
