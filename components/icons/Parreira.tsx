const FOLHA =
  "M0 15C-1.5 11-4 10-8 12c.5-3-1-5-6-5.5 3-2 3.5-4.5 1.5-8.5 3.5.5 5.5-.5 6-3.500C-4-6-2.5-9 0-14c2.5 5 4 8 6.5 8.5.5 3 2.5 4 6 3.5-2 4-1.5 6.5 1.5 8.5-5 .5-6.5 2.5-6 5.5-4-2-6.5-1-8 3Z";
const UVAS = [
  [-6, -5],
  [0, -6],
  [6, -5],
  [-3, 0],
  [3, 0],
  [0, 5.5],
];

type PecaProps = { transform?: string; cor: string; nervura?: string };

export function FolhaParreira({ transform, cor, nervura }: PecaProps) {
  return (
    <g transform={transform}>
      <path d={FOLHA} fill={cor} />
      {nervura && <path d="M0 15V-9M0 7l-8-3M0 7l8-3M0 2l-7-4M0 2l7-4" stroke={nervura} strokeWidth=".9" fill="none" strokeLinecap="round" />}
    </g>
  );
}

export function CachoUva({ transform, cor, nervura }: PecaProps) {
  return (
    <g transform={transform}>
      {UVAS.map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="3.5" fill={cor} stroke={nervura} strokeWidth=".7" />
      ))}
    </g>
  );
}

/** Ramo horizontal de parreira, usado como remate discreto. */
export function RamoParreira({ className = "", folha = "currentColor", uva = "currentColor" }: { className?: string; folha?: string; uva?: string }) {
  return (
    <svg viewBox="0 0 240 48" className={className} aria-hidden="true">
      <path d="M8 26C46 6 78 44 120 24s74 18 112-2" fill="none" stroke={folha} strokeWidth="1.4" strokeLinecap="round" />
      <FolhaParreira transform="translate(46 13) rotate(-24) scale(.82)" cor={folha} />
      <CachoUva transform="translate(82 37) scale(.9)" cor={uva} />
      <FolhaParreira transform="translate(120 12) scale(.95)" cor={folha} />
      <CachoUva transform="translate(160 38) scale(.9)" cor={uva} />
      <FolhaParreira transform="translate(196 14) rotate(22) scale(.82)" cor={folha} />
    </svg>
  );
}
