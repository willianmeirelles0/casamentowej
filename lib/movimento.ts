import { useEffect, type RefObject } from "react";

export const limitar = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** Transição suave de 0 a 1 enquanto v vai de a até b. */
export const suave = (v: number, a: number, b: number) => {
  const t = limitar((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const menosMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Chama `aplicar` com o avanço (0 a 1) do elemento pela tela, só enquanto ele está visível.
 *  0 = o topo do elemento toca `inicio` da altura da tela; 1 = a base toca `fim`. */
export function useAvancoScroll(
  ref: RefObject<HTMLElement | null>,
  aplicar: (avanco: number) => void,
  inicio = 0.9,
  fim = 0.6,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (menosMovimento()) {
      aplicar(1);
      return;
    }
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const r = el.getBoundingClientRect();
      const alt = window.innerHeight;
      const total = r.height + alt * (inicio - fim);
      aplicar(limitar((alt * inicio - r.top) / total));
    };
    const pedir = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    const observador = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) window.addEventListener("scroll", pedir, { passive: true });
      else window.removeEventListener("scroll", pedir);
      pedir();
    });
    observador.observe(el);
    return () => {
      observador.disconnect();
      window.removeEventListener("scroll", pedir);
      cancelAnimationFrame(quadro);
    };
    // aplicar só escreve em refs; medir uma vez por montagem basta
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
