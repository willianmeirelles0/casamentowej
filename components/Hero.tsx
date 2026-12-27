"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useAudioExperiencia } from "@/components/experiencia/AudioContext";
import { limitar, menosMovimento, suave } from "@/lib/movimento";
import { COUPLE } from "@/lib/wedding";

/** Panorama com fundo transparente: igreja à esquerda, Casa da Serra à direita. As versões de
 *  dia e de noite precisam ter exatamente o mesmo enquadramento (ver README). */
const PANORAMA = { dia: "/images/v2/panorama-dia.webp", noite: "/images/v2/panorama-noite.webp", proporcao: 2400 / 820 };

const DURACAO_MS = 8500;
const ESPERA_MS = 1900;
const MARGEM_X = 0.15; // o sol anda entre 15% e 85% da largura

const DICA_LUA = "Arraste a lua para reviver o dia";

const HORARIOS = [
  [0.45, "tarde"],
  [0.66, "pôr do sol"],
  [1.01, "noite"],
] as const;

export default function Hero() {
  const { convitePronto } = useAudioExperiencia();
  const secao = useRef<HTMLElement>(null);
  const faixa = useRef<HTMLDivElement>(null);
  const noite = useRef<HTMLDivElement>(null);
  const calor = useRef<HTMLDivElement>(null);
  const ceuPoente = useRef<HTMLDivElement>(null);
  const ceuNoite = useRef<HTMLDivElement>(null);
  const nuvens = useRef<HTMLDivElement>(null);
  const astro = useRef<HTMLDivElement>(null);
  const sol = useRef<HTMLSpanElement>(null);
  const discoPoente = useRef<HTMLSpanElement>(null);
  const lua = useRef<HTMLSpanElement>(null);
  const texto = useRef<HTMLDivElement>(null);
  const hora = useRef(0);
  const quadro = useRef(0);
  const arrastando = useRef(false);
  const [dica, setDica] = useState("");

  const aplicar = useCallback((t: number) => {
    hora.current = t;
    const s = secao.current;
    if (!s || !faixa.current || !astro.current) return;
    const l = s.clientWidth;
    const a = s.clientHeight;
    const escurece = suave(t, 0.6, 0.86);
    const poente = suave(t, 0.3, 0.58);

    const folga = Math.max(0, faixa.current.offsetWidth - l);
    faixa.current.style.transform = `translate3d(${-folga * suave(t, 0.06, 0.8)}px,0,0)`;
    noite.current!.style.opacity = String(escurece);
    calor.current!.style.opacity = String(poente * (1 - escurece) * 0.42);
    ceuPoente.current!.style.opacity = String(poente);
    ceuNoite.current!.style.opacity = String(escurece);
    nuvens.current!.style.opacity = String(0.95 - escurece * 0.8);
    nuvens.current!.style.transform = `translate3d(${-t * 12}%,0,0)`;

    // o arco passa logo acima das montanhas; o texto fica na parte de cima do céu
    const topoFaixa = a - faixa.current.offsetHeight;
    const x = l * (MARGEM_X + (1 - 2 * MARGEM_X) * t);
    const y = topoFaixa - 6 - Math.sin(Math.PI * limitar(t)) * a * 0.045;
    astro.current.style.transform = `translate3d(${x}px,${y}px,0)`;
    sol.current!.style.opacity = String(1 - suave(t, 0.66, 0.8));
    discoPoente.current!.style.opacity = String(poente);
    lua.current!.style.opacity = String(suave(t, 0.7, 0.84));

    texto.current!.style.color = t > 0.6 ? "#fdf4e0" : "#2a1a2b";
    s.dataset.ceu = t > 0.6 ? "noite" : "dia";
    astro.current.setAttribute("aria-valuenow", String(Math.round(t * 100)));
    astro.current.setAttribute("aria-valuetext", HORARIOS.find(([ate]) => t < ate)![1]);
  }, []);

  useEffect(() => {
    aplicar(hora.current);
    const aoRedimensionar = () => aplicar(hora.current);
    window.addEventListener("resize", aoRedimensionar);
    return () => window.removeEventListener("resize", aoRedimensionar);
  }, [aplicar]);

  // o sol atravessa o céu sozinho uma vez, logo depois que a capa abre
  useEffect(() => {
    if (!convitePronto) return;
    if (menosMovimento()) {
      const id = requestAnimationFrame(() => setDica("Arraste o sol para ver o dia passar"));
      return () => cancelAnimationFrame(id);
    }
    const inicio = performance.now() + ESPERA_MS;
    const passo = (agora: number) => {
      const k = limitar((agora - inicio) / DURACAO_MS);
      aplicar(k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
      if (k < 1) quadro.current = requestAnimationFrame(passo);
      else setDica(DICA_LUA);
    };
    quadro.current = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro.current);
  }, [convitePronto, aplicar]);

  const seguirDedo = (e: PointerEvent) => {
    const r = secao.current!.getBoundingClientRect();
    aplicar(limitar(((e.clientX - r.left) / r.width - MARGEM_X) / (1 - 2 * MARGEM_X)));
  };
  const aoTocar = (e: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(quadro.current);
    arrastando.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    seguirDedo(e);
    setDica(DICA_LUA);
  };
  const aoTeclar = (e: KeyboardEvent) => {
    const passo = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key];
    if (!passo) return;
    e.preventDefault();
    cancelAnimationFrame(quadro.current);
    aplicar(limitar(hora.current + passo));
  };

  return (
    <section
      id="topo"
      ref={secao}
      tabIndex={-1}
      data-ceu="dia"
      className="cena relative h-[100svh] min-h-[34rem] overflow-hidden outline-none"
    >
      <div className="papel-grao absolute inset-0">
        <div className="cena-camada cena-dia" />
        <div ref={ceuPoente} className="cena-camada cena-poente opacity-0" />
        <div ref={ceuNoite} className="cena-camada cena-noite opacity-0">
          <div className="cena-camada estrelas" />
        </div>
        <div ref={nuvens} className="absolute left-0 top-[14svh] h-[34svh] w-[max(170vw,60rem)]">
          <Image src="/images/v2/nuvens.webp" alt="" fill sizes="1200px" loading="eager" className="object-contain object-left" />
        </div>
      </div>

      <div
        ref={astro}
        role="slider"
        tabIndex={0}
        aria-label="Hora do dia: arraste o sol ou a lua"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-valuetext="tarde"
        onPointerDown={aoTocar}
        onPointerMove={(e) => arrastando.current && seguirDedo(e)}
        onPointerUp={() => (arrastando.current = false)}
        onPointerCancel={() => (arrastando.current = false)}
        onKeyDown={aoTeclar}
        className="absolute left-0 top-0 z-20 -ml-11 -mt-11 grid h-[5.5rem] w-[5.5rem] cursor-grab touch-pan-y place-items-center rounded-full active:cursor-grabbing"
      >
        <span
          ref={sol}
          className="col-start-1 row-start-1 grid h-12 w-12 place-items-center rounded-full bg-[#ffe9a3] shadow-[0_0_34px_14px_rgb(255_233_163/0.65)]"
        >
          <span ref={discoPoente} className="h-12 w-12 rounded-full bg-[#ff9a5a] opacity-0 shadow-[0_0_44px_18px_rgb(255_140_80/0.6)]" />
        </span>
        <span ref={lua} className="col-start-1 row-start-1 h-12 w-12 opacity-0 drop-shadow-[0_0_16px_rgb(220_228_255/0.75)]">
          {/* 24/04/2027: quatro dias depois da lua cheia, cerca de 85% iluminada */}
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="#8a93bd" opacity=".55" />
            <path d="M24 2a22 22 0 0 1 0 44A15.5 22 0 0 1 24 2Z" fill="#f6f1df" />
            <g fill="#d9d5cb">
              <circle cx="31" cy="16" r="4.2" />
              <circle cx="22" cy="27" r="3" />
              <circle cx="34" cy="31" r="2.4" />
              <circle cx="24" cy="38" r="1.8" />
            </g>
          </svg>
        </span>
      </div>

      <div ref={faixa} className="absolute bottom-0 left-0" style={{ height: "var(--h-faixa)", aspectRatio: PANORAMA.proporcao }}>
        <Image src={PANORAMA.dia} alt="Aquarela da Igreja São Bento e da Casa da Serra entre os parreirais da Serra Gaúcha" fill preload sizes="(max-width: 640px) 300vw, 150vw" className="object-cover" />
        <div ref={noite} className="absolute inset-0 opacity-0">
          <Image src={PANORAMA.noite} alt="" fill loading="eager" sizes="(max-width: 640px) 300vw, 150vw" className="object-cover" />
        </div>
        <div ref={calor} className="absolute inset-0 bg-gradient-to-t from-[#f0a060] via-[#f0a060]/60 to-transparent opacity-0" />
      </div>

      <div ref={texto} className="hero-texto pointer-events-none absolute inset-x-0 top-[max(4rem,9.5svh)] z-10 px-5 text-center transition-colors duration-700">
        <p className="text-[clamp(0.95rem,2.1svh,1.15rem)]">Save the date</p>
        <h1 className="mt-[1svh] font-titulo text-[clamp(2.3rem,min(11.6vw,6.2svh),5.4rem)] font-medium italic leading-[0.93] tracking-[-0.03em] lg:text-[min(5.6vw,8.5svh)]">
          <span className="block whitespace-nowrap lg:inline">{COUPLE.bride}</span>{" "}
          <span className="block text-[0.72em] leading-[0.95] lg:inline lg:text-[1em]">&amp;</span>{" "}
          <span className="block whitespace-nowrap lg:inline">{COUPLE.groom}</span>
        </h1>
        <p className="mt-[1.6svh] font-titulo text-[clamp(1.4rem,3.6svh,2.1rem)] tracking-[0.04em]">24.04.27</p>
        <p className="text-[clamp(0.95rem,2.1svh,1.15rem)]">Prepare-se para o nosso grande dia!</p>
      </div>

      <p
        className={`pointer-events-none absolute inset-x-0 bottom-[max(1.4rem,3.4svh)] z-10 text-center text-[0.95rem] text-papel [text-shadow:0_1px_8px_rgb(12_18_48/0.9)] transition-opacity duration-1000 ${
          dica ? "opacity-100" : "opacity-0"
        }`}
      >
        {dica || DICA_LUA}
      </p>
    </section>
  );
}
