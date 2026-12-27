const LAMPADAS = Array.from({ length: 13 }, (_, i) => {
  const x = 14 + i * 31;
  return { x, y: 20 + Math.abs(Math.sin((x / 400) * Math.PI * 2)) * 30 };
});

/** Varal que acende da esquerda para a direita conforme `acesas` vai de 0 a 1. */
export default function VaralDeLuzes({ acesas }: { acesas: number }) {
  const ate = Math.round(acesas * LAMPADAS.length);
  return (
    <svg viewBox="0 0 400 78" className="w-full overflow-visible" aria-hidden="true">
      <path d={`M-10 14L${LAMPADAS.map((l) => `${l.x} ${l.y}`).join("L")}L410 14`} fill="none" stroke="#8d95c4" strokeWidth="1.2" />
      {LAMPADAS.map((l, i) => (
        <g key={l.x}>
          <path d={`M${l.x} ${l.y}v7`} stroke="#8d95c4" strokeWidth="3" />
          <ellipse cx={l.x} cy={l.y + 13} rx="5" ry="6.5" className={`lampada ${i < ate ? "acesa" : ""}`} style={{ transitionDelay: `${i * 45}ms` }} />
        </g>
      ))}
    </svg>
  );
}
