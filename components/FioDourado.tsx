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
  /** pontos da curva em passos iguais: posição e comprimento já percorrido (0 a 1) */
  tabela: { x: number; y: number; c: number }[];
  comprimento: number;
  enfeite: boolean;
};

const PASSOS = 26;
const PASSO_RITMO = 16;
const TEMPO_MS = 50; // quanto a ponta demora para alcançar a rolagem, igual a 30, 60 ou 120 quadros/s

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
  return { x1, x2, y1, y2, d: `M${x1} 0C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${x2} ${h}`, tabela, comprimento: total, enfeite: h > 90 && Math.abs(x2 - x1) > 90 };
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

/** Ritmo do desenho: para cada altura da página, quanto do fio já deve estar pronto. No celular as
 *  curvas atravessam a tela em poucos pixels de altura; a média numa janela de rolagem espalha essa
 *  travessia, e a ponta anda junto com o dedo em vez de saltar para o lado. */
function montarRitmo(trechos: Trecho[], janela: number) {
  const ys: number[] = [];
  const cs: number[] = [];
  let total = 0;
  for (const t of trechos) {
    for (const p of t.tabela) {
      ys.push(t.y1 + p.y);
      cs.push(total + p.c * t.comprimento);
    }
    total += t.comprimento;
  }
  const inicio = ys[0] - janela;
  const fim = ys[ys.length - 1] + janela;
  let k = 0;
  const bruto: number[] = [];
  const n = Math.ceil((fim - inicio) / PASSO_RITMO) + 1;
  for (let i = 0; i < n; i++) {
    const y = inicio + i * PASSO_RITMO;
    while (k < ys.length - 2 && ys[k + 1] < y) k++;
    bruto.push(cs[k] + (cs[k + 1] - cs[k]) * limitar((y - ys[k]) / (ys[k + 1] - ys[k] || 1)));
  }
  const raio = Math.round(janela / PASSO_RITMO);
  const ritmo = bruto.map((_, i) => {
    let soma = 0;
    for (let j = i - raio; j <= i + raio; j++) soma += j < 0 ? 0 : j >= n ? total : bruto[j];
    return soma / (2 * raio + 1);
  });
  ritmo[0] = 0;
  ritmo[n - 1] = total;
  const em = (y: number) => {
    const p = limitar((y - inicio) / PASSO_RITMO, 0, n - 1);
    const i = Math.min(n - 2, Math.floor(p));
    return ritmo[i] + (ritmo[i + 1] - ritmo[i]) * (p - i);
  };
  return { em, inicio, fim: inicio + (n - 1) * PASSO_RITMO, total };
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
    // a altura da tela muda quando a barra do Safari encolhe; seguir essa mudança faria a ponta pular
    let largura = window.innerWidth;
    let alt = window.innerHeight;
    const ritmo = montarRitmo(trechos, alt * 0.16);
    const feitos: number[] = [];
    let aceso = false;
    let atual = parado ? ritmo.fim : Math.max(altura.current, ritmo.inicio);
    let quadro = 0;
    let antes = 0;

    const desenhar = () => {
      const feito = ritmo.em(atual);
      let base = 0;
      trechos.forEach((t, i) => {
        const v = limitar((feito - base) / t.comprimento);
        base += t.comprimento;
        if (feitos[i] === v) return;
        feitos[i] = v;
        const traco = tracos.current[i];
        if (traco) {
          traco.style.strokeDashoffset = String(1 - v);
          traco.style.visibility = v > 0 ? "visible" : "hidden";
        }
        enfeites.current[i]?.classList.toggle("brotou", v > 0.5);
        if (centelha.current && v > 0 && (v < 1 || i === trechos.length - 1)) {
          const j = Math.max(1, t.tabela.findIndex((p) => p.c >= v));
          const [a, b] = [t.tabela[j - 1], t.tabela[j]];
          const k = limitar((v - a.c) / (b.c - a.c || 1));
          centelha.current.style.transform = `translate3d(${a.x + (b.x - a.x) * k}px,${t.y1 + a.y + (b.y - a.y) * k}px,0)`;
        }
      });
      if (centelha.current) centelha.current.style.opacity = feito > 2 && feito < ritmo.total - 1 ? "1" : "0";
      if (aceso !== feito >= ritmo.total - 1) {
        aceso = !aceso;
        document.getElementById("fio-fim")?.classList.toggle("aceso", aceso);
      }
    };

    const alvo = () => Math.min(ritmo.fim, alt * 0.66 - principal.getBoundingClientRect().top);
    const passo = (agora: number) => {
      const dt = Math.min(100, agora - (antes || agora - 16));
      antes = agora;
      const falta = alvo() - atual;
      const pronto = document.documentElement.dataset.capa !== "mostrar";
      if (pronto) atual += Math.abs(falta) < 0.5 ? falta : falta * (1 - Math.exp(-dt / TEMPO_MS));
      altura.current = atual;
      desenhar();
      quadro = Math.abs(falta) >= 0.5 || !pronto ? requestAnimationFrame(passo) : 0;
      if (!quadro) antes = 0;
    };
    const pedir = () => {
      if (!quadro) quadro = requestAnimationFrame(passo);
    };
    const aoRedimensionar = () => {
      if (window.innerWidth === largura) return;
      largura = window.innerWidth;
      alt = window.innerHeight;
      pedir();
    };

    if (parado) {
      desenhar();
      return;
    }
    // recarregou no meio da página: começa perto de onde a pessoa está, sem percorrer tudo
    if (altura.current < 0) atual = Math.max(atual, alvo() - alt);
    pedir();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", aoRedimensionar);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", aoRedimensionar);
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
      <div ref={centelha} className="absolute left-0 top-0 opacity-0 transition-opacity duration-500 will-change-transform">
        <div className="absolute -left-5 -top-5 h-10 w-10 rounded-full bg-[radial-gradient(circle,rgb(255_236_190/0.95),rgb(233_200_120/0.35)_40%,transparent_70%)]" />
        <svg viewBox="-10 -10 20 20" className="absolute -left-2.5 -top-2.5 h-5 w-5">
          <path d="M0-8 6 0 0 8-6 0Z" fill="#fff3d2" stroke="#a17a35" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}
