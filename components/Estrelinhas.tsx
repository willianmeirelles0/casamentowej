import type { CSSProperties } from "react";

/** Estrelas que cintilam. Cada item: posição (% da largura, % da altura) e tamanho em px. */
export default function Estrelinhas({ lista }: { lista: number[][] }) {
  return lista.map(([x, y, t], i) => (
    <svg
      key={i}
      viewBox="-14 -14 28 28"
      className="estrelinha absolute"
      style={{ left: `${x}%`, top: `${y}%`, width: t * 1.4, height: t * 1.4, "--ini": `${-((i * 1.7) % 4)}s` } as CSSProperties}
      aria-hidden="true"
    >
      <circle r="7" fill="#fffaf0" opacity=".22" />
      <path d="M0-10Q1.3-1.3 10 0 1.3 1.3 0 10-1.3 1.3-10 0-1.3-1.3 0-10Z" fill="#fffaf0" />
    </svg>
  ));
}
