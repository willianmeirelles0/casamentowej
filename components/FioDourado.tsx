"use client";

import { useEffect, useRef, useState } from "react";
import { CachoUva, FolhaParreira } from "@/components/icons/Parreira";
import { limitar, menosMovimento } from "@/lib/movimento";

/** Caminho dourado que nasce logo abaixo da abertura, passa por trás da roleta e das fotos e termina
 *  na confirmação de presença, desenhado conforme a página rola.
 *
 *  O trajeto é definido no próprio conteúdo, pelos elementos com data-fio, na ordem da página:
 *    ponto        passa pelo centro do elemento (some atrás dele se ele for opaco)
 *    esq / dir    acompanha a margem do elemento, para nunca cruzar o texto
 *    esq-meio / dir-meio   toca a margem só na altura do meio do elemento
 *    fim          termina na borda esquerda do elemento */
type Trecho = {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  d: string;
  /** altura percorrida (0 a 1) -> comprimento percorrido (0 a 1), em passos iguais da curva */
  tabela: { x: number; y: number; c: number }[];
  enfeite: boolean;
};

const PASSOS = 26;

function montarTrecho(x1: number, y1: number, x2: number, y2: number, fim: boolean): Trecho {
  const h = y2 - y1;
  // tangentes verticais nas pontas; no fim a linha chega deitada, encostando no divisor
  const c1 = [x1, h * (fim ? 0.7 : 0.5)];
  const c2 = fim ? [x1 + (x2 - x1) * 0.35, h] : [x2, h * 0.5];
  const tabela: Trecho["tabela"] = [];
  let total = 0;
  for (let i = 0; i <= PASSOS; i++) {
    const t = i / PASSOS;
    const u = 1 - t;
    const x = u ** 3 * x1 + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * x2;
    const y = 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * h;
    const antes = tabela[i - 1];
    if (antes) total += Math.hypot(x - antes.x, y - antes.y);
    tabela.push({ x, y, c: total });
  }
  tabela.forEach((p) => (p.c /= total || 1));
  return { x1, x2, y1, y2, d: `M${x1} 0C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${x2} ${h}`, tabela, enfeite: h > 90 && Math.abs(x2 - x1) > 90 };
}

function medir(principal: HTMLElement): Trecho[] {
  const largura = principal.clientWidth;
  const trechos: Trecho[] = [];
  let x = 0;
  let y = -1;
  const ir = (px: number, py: number, fim = false) => {
    // pontos quase na mesma altura (colunas lado a lado no computador) dariam um risco deitado
    // por cima do texto: são pulados
    if (y >= 0 && !fim && py - y < Math.max(1, Math.abs(px - x) * 0.12)) return false;
    if (y >= 0) trechos.push(montarTrecho(x, y, px, Math.max(py, y + 1), fim));
    [x, y] = [px, py];
    return true;
  };
  principal.querySelectorAll<HTMLElement>("[data-fio]").forEach((el) => {
    // offsetTop ignora as transformações das animações de entrada
    let ex = 0;
    let ey = 0;
    for (let n: HTMLElement | null = el; n && n !== principal; n = n.offsetParent as HTMLElement | null) {
      ex += n.offsetLeft;
      ey += n.offsetTop;
    }
    const { offsetWidth: l, offsetHeight: a } = el;
    if (!l && !a) return;
    const [tipo, meio] = el.dataset.fio!.split("-");
    const recuo = largura < 768 ? 13 : 40;
    if (tipo === "ponto") ir(ex + l / 2, ey + a / 2);
    else if (tipo === "fim") ir(ex, ey + a / 2, true);
    else {
      const mx = tipo === "esq" ? Math.max(9, ex - recuo) : Math.min(largura - 9, ex + l + recuo);
      if (meio) ir(mx, ey + a / 2);
      else if (ir(mx, ey)) ir(mx, ey + a);
    }
  });
  return trechos;
}

export default function FioDourado() {
  const raiz = useRef<HTMLDivElement>(null);
  const centelha = useRef<HTMLDivElement>(null);
  const tracos = useRef<(SVGPathElement | null)[]>([]);
  const enfeites = useRef<(SVGGElement | null)[]>([]);
  /** até onde o fio já foi desenhado; sobrevive às novas medições (fonte, giro de tela, formulário) */
  const altura = useRef(-1);
  const [trechos, setTrechos] = useState<Trecho[]>([]);

  useEffect(() => {
    const principal = raiz.current!.parentElement!;
    let espera = 0;
    const observador = new ResizeObserver(() => {
      clearTimeout(espera);
      espera = window.setTimeout(() => setTrechos(medir(principal)), 120);
    });
    observador.observe(principal);
    return () => {
      clearTimeout(espera);
      observador.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!trechos.length) return;
    const principal = raiz.current!.parentElement!;
    const parado = menosMovimento();
    const fim = trechos[trechos.length - 1].y2;
    const feitos: number[] = [];
    let atual = parado ? fim : Math.max(altura.current, trechos[0].y1);
    let quadro = 0;

    const desenhar = () => {
      trechos.forEach((t, i) => {
        const v = limitar((atual - t.y1) / (t.y2 - t.y1));
        if (feitos[i] === v) return;
        feitos[i] = v;
        const y = v * (t.y2 - t.y1);
        const j = Math.max(1, t.tabela.findIndex((p) => p.y >= y - 0.01));
        const [a, b] = [t.tabela[j - 1], t.tabela[j]];
        const k = limitar((y - a.y) / (b.y - a.y || 1));
        const traco = tracos.current[i];
        if (traco) {
          traco.style.strokeDashoffset = String(1 - (a.c + (b.c - a.c) * k));
          traco.style.visibility = v > 0 ? "visible" : "hidden";
        }
        enfeites.current[i]?.classList.toggle("brotou", v > 0.5);
        if (centelha.current && v > 0 && (v < 1 || i === trechos.length - 1)) {
          centelha.current.style.transform = `translate3d(${a.x + (b.x - a.x) * k}px,${atual > fim ? fim : atual}px,0)`;
        }
      });
      if (centelha.current) centelha.current.style.opacity = atual > trechos[0].y1 + 2 && atual < fim - 1 ? "1" : "0";
      document.getElementById("fio-fim")?.classList.toggle("aceso", atual >= fim - 1);
    };

    const alvo = () => {
      const alt = window.innerHeight;
      const rolado = -principal.getBoundingClientRect().top;
      return Math.min(fim, rolado + alt * 0.66);
    };
    const passo = () => {
      const falta = alvo() - atual;
      const pronto = document.documentElement.dataset.capa !== "mostrar";
      if (pronto) atual += Math.abs(falta) < 0.5 ? falta : falta * 0.11;
      altura.current = atual;
      desenhar();
      quadro = Math.abs(falta) >= 0.5 || !pronto ? requestAnimationFrame(passo) : 0;
    };
    const pedir = () => {
      if (!quadro) quadro = requestAnimationFrame(passo);
    };

    if (parado) {
      desenhar();
      return;
    }
    // recarregou no meio da página: começa perto de onde a pessoa está, sem percorrer tudo
    if (altura.current < 0) atual = Math.max(atual, alvo() - window.innerHeight);
    pedir();
    window.addEventListener("scroll", pedir, { passive: true });
    return () => {
      window.removeEventListener("scroll", pedir);
      cancelAnimationFrame(quadro);
    };
  }, [trechos]);

  return (
    <div ref={raiz} className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
      <svg width="0" height="0" className="absolute">
        <linearGradient id="ouro-fio" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="60" y2="150" spreadMethod="reflect">
          <stop offset="0" stopColor="#a17a35" />
          <stop offset=".45" stopColor="#c9a55c" />
          <stop offset=".62" stopColor="#f0dba8" />
          <stop offset="1" stopColor="#b08c46" />
        </linearGradient>
      </svg>
      {trechos.map((t, i) => (
        <svg key={i} className="absolute left-0 w-full overflow-visible" style={{ top: t.y1, height: t.y2 - t.y1 }}>
          {/* o mesmo dourado, contado do topo da página: sem salto de cor entre um trecho e outro */}
          <linearGradient id={`ouro-fio-${i}`} href="#ouro-fio" gradientTransform={`translate(0 ${-t.y1})`} />
          <path d={t.d} fill="none" stroke="#b8955a" strokeOpacity=".5" strokeWidth="1.4" strokeDasharray="0.1 7" strokeLinecap="round" />
          <path
            ref={(el) => {
              tracos.current[i] = el;
            }}
            d={t.d}
            pathLength={1}
            fill="none"
            stroke={`url(#ouro-fio-${i})`}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="1"
            style={{ strokeDashoffset: 1, visibility: "hidden" }}
          />
          {t.enfeite && (
            <g transform={`translate(${(t.x1 + t.x2) / 2} ${(t.y2 - t.y1) / 2}) rotate(${t.x2 > t.x1 ? -35 : 35})`}>
              <g
                className="fio-folha"
                ref={(el) => {
                  enfeites.current[i] = el;
                }}
              >
                <FolhaParreira transform="translate(0 -15) scale(.85)" cor="#b8955a" nervura="#fdfaf3" />
                {i % 2 ? <CachoUva transform="translate(9 13) scale(.7)" cor="#c9a55c" nervura="#8a6828" /> : <FolhaParreira transform="translate(8 14) rotate(165) scale(.6)" cor="#c9a55c" nervura="#fdfaf3" />}
              </g>
            </g>
          )}
        </svg>
      ))}
      <div ref={centelha} className="absolute left-0 top-0 opacity-0 transition-opacity duration-500">
        <div className="absolute -left-5 -top-5 h-10 w-10 rounded-full bg-[radial-gradient(circle,rgb(255_236_190/0.95),rgb(233_200_120/0.35)_40%,transparent_70%)]" />
        <svg viewBox="-10 -10 20 20" className="absolute -left-2.5 -top-2.5 h-5 w-5">
          <path d="M0-8 6 0 0 8-6 0Z" fill="#fff3d2" stroke="#a17a35" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}
