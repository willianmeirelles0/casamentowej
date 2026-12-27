import type { CSSProperties } from "react";

/** Posição (% da largura, % da altura) e tamanho em px. Poucas e pequenas no pôr do sol, mais
 *  cheias perto da noite. O lado direito fica livre para o fio dourado. */
const ESTRELAS = [
  [16, 3, 11],
  [47, 7, 9],
  [90, 10, 12],
  [30, 15, 14],
  [62, 19, 10],
  [8, 25, 12],
  [48, 30, 15],
  [93, 34, 10],
  [66, 41, 12],
  [6, 40, 10],
  [55, 55, 9],
  [91, 60, 14],
  [64, 68, 13],
  [8, 76, 14],
  [50, 81, 10],
  [92, 86, 11],
];

/** Estrelas que surgem uma a uma e uma lua cheia, por cima do degradê do dia para a noite. */
export default function CeuAnoitecendo() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[23rem] overflow-hidden" aria-hidden="true">
      <div className="estrelas piscam absolute inset-0 [mask-image:linear-gradient(transparent_12%,#000_65%)]" />
      {ESTRELAS.map(([x, y, t], i) => (
        <svg
          key={i}
          viewBox="-10 -10 20 20"
          className="estrelinha absolute"
          style={{ left: `${x}%`, top: `${y}%`, width: t, height: t, "--ini": `${-((i * 1.7) % 4)}s` } as CSSProperties}
        >
          <path d="M0-10Q1.3-1.3 10 0 1.3 1.3 0 10-1.3 1.3-10 0-1.3-1.3 0-10Z" fill="#fffaf0" />
        </svg>
      ))}
      <div className="lua-cheia absolute left-[15%] top-[41%] h-24 w-24 sm:left-[24%] sm:h-28 sm:w-28">
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <defs>
            <radialGradient id="lua-cheia" cx=".4" cy=".36" r=".72">
              <stop offset="0" stopColor="#fffbee" />
              <stop offset=".7" stopColor="#fbf3dc" />
              <stop offset="1" stopColor="#f0e3c6" />
            </radialGradient>
          </defs>
          <circle cx="48" cy="48" r="48" fill="url(#lua-cheia)" />
          <g fill="#dccfb4" opacity=".7">
            <circle cx="62" cy="30" r="9" />
            <circle cx="34" cy="40" r="6" />
            <circle cx="52" cy="60" r="11" />
            <circle cx="73" cy="55" r="5" />
            <circle cx="29" cy="64" r="4.5" />
            <circle cx="44" cy="20" r="3.5" />
            <circle cx="66" cy="77" r="4" />
          </g>
        </svg>
      </div>
    </div>
  );
}
