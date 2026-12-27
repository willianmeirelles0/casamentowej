export const limitar = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** Transição suave de 0 a 1 enquanto v vai de a até b. */
export const suave = (v: number, a: number, b: number) => {
  const t = limitar((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const menosMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
