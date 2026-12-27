/** Serras em camadas: é aqui que a página passa da manhã clara para a noite. */
export default function Anoitecer() {
  return (
    <div className="relative -mt-10 h-[19rem] overflow-hidden bg-[linear-gradient(180deg,transparent,#d9c8bd_38%,#b9a2a8_70%)]" aria-hidden="true">
      <span data-fio="ponto" className="absolute left-[80%] top-[42%] h-px w-px" />
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="serra-longe absolute inset-x-0 bottom-0 h-[74%] w-full">
        <path d="M0 74C44 40 70 66 104 46S168 8 210 34s62 4 98-8 62 22 92 14V200H0Z" fill="#8f7b90" />
      </svg>
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="serra-meio absolute inset-x-0 bottom-0 h-[56%] w-full">
        <path d="M0 40C50 66 86 20 138 34s76 40 128 18 84-34 134-10V200H0Z" fill="#574367" />
      </svg>
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-[34%] w-full">
        <path d="M0 66C60 20 116 70 186 46s120-34 214 10V200H0Z" fill="#1d1230" />
        {/* luzinhas da serra */}
        {[
          [58, 78],
          [66, 92],
          [142, 84],
          [246, 74],
          [258, 88],
          [330, 72],
        ].map(([x, y]) => (
          <ellipse key={x} cx={x} cy={y} rx="1.3" ry="2.4" fill="#ffe3a0" />
        ))}
      </svg>
    </div>
  );
}
