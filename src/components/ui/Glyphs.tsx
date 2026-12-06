/** Sinais gráficos da pista: setas de curva e faixa quadriculada. */

type GlyphProps = { className?: string };

/** Setas de curva da pista (›››). */
export function Chevrons({ className = "" }: GlyphProps) {
  return (
    <svg viewBox="0 0 30 16" className={className} aria-hidden="true" fill="currentColor">
      <path d="M0 0h5l7 8-7 8H0l7-8zM9 0h5l7 8-7 8H9l7-8zM18 0h5l7 8-7 8h-5l7-8z" />
    </svg>
  );
}

/** Faixa quadriculada (linha de largada/chegada). */
export function CheckerStrip({ className = "", rows = 2 }: GlyphProps & { rows?: number }) {
  return <div aria-hidden="true" className={`checker ${className}`} style={{ height: `${rows * 14}px` }} />;
}
