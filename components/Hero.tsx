"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useAudioExperiencia } from "@/components/experiencia/AudioContext";
import { limitar, menosMovimento, suave } from "@/lib/movimento";
import { COUPLE } from "@/lib/wedding";

/** Panorama com fundo transparente: igreja à esquerda, Casa da Serra à direita. As versões de
 *  dia e de noite precisam ter exatamente o mesmo enquadramento (ver README). */
const PANORAMA = { dia: "/images/v2/panorama-dia.webp", noite: "/images/v2/panorama-noturno.webp", proporcao: 2400 / 820 };

const DURACAO_MS = 8500;
const ESPERA_MS = 3600; // os nomes terminam de ser escritos antes de o sol andar
const MARGEM_X = 0.15; // o sol anda entre 15% e 85% da largura

const DICA_LUA = "Arraste a lua para reviver o dia";

const atraso = (s: number) => ({ "--ini": `${s}s` }) as CSSProperties;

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

    texto.current!.style.color = t > 0.6 ? "#f6e7c4" : "#3a2a1c";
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
      className="cena relative h-[100svh] min-h-[34rem] overflow-hidden outline-none"
    >
      <div className="papel-grao absolute inset-0">
        <div className="cena-camada cena-dia" />
        <div ref={ceuPoente} className="cena-camada cena-poente opacity-0" />
        <div ref={ceuNoite} className="cena-camada cena-noite opacity-0">
          <div className="cena-camada estrelas" />
        </div>
        <div ref={nuvens} className="absolute left-0 top-[14svh] h-[34svh] w-[max(170vw,60rem)]">
          <Image src="/images/v2/nuvens.webp" alt="" fill sizes="1200px" loading="eager" className="nuvens-vento object-contain object-left" />
        </div>
      </div>

      <div className="cena-astro">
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
        className="absolute left-0 top-0 -ml-11 -mt-11 grid h-[5.5rem] w-[5.5rem] cursor-grab touch-pan-y place-items-center rounded-full active:cursor-grabbing"
      >
        <span
          ref={sol}
          className="col-start-1 row-start-1 grid h-12 w-12 place-items-center rounded-full bg-[#ffe9a3] shadow-[0_0_34px_14px_rgb(255_233_163/0.65)]"
        >
          <span ref={discoPoente} className="h-12 w-12 rounded-full bg-[#f6b27a] opacity-0 shadow-[0_0_44px_18px_rgb(246_178_122/0.6)]" />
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
      </div>

      <div className="cena-zoom" style={{ aspectRatio: PANORAMA.proporcao }}>
      {/* continua o cenário para a esquerda (espelhado): só aparece na borda da janela da capa */}
      <div className="absolute inset-y-0 right-full w-[7%] overflow-hidden">
        <div className="absolute inset-y-0 right-0 -scale-x-100" style={{ aspectRatio: PANORAMA.proporcao }}>
          <Image src={PANORAMA.dia} alt="" fill loading="eager" sizes="(max-width: 640px) 300vw, 150vw" className="object-cover" />
        </div>
      </div>
      <div ref={faixa} className="absolute inset-0">
        <Image src={PANORAMA.dia} alt="Aquarela da Igreja São Bento e da Casa da Serra entre os parreirais da Serra Gaúcha" fill preload sizes="(max-width: 640px) 300vw, 150vw" className="object-cover" />
        <div ref={noite} className="absolute inset-0 opacity-0">
          <Image src={PANORAMA.noite} alt="" fill loading="eager" sizes="(max-width: 640px) 300vw, 150vw" className="object-cover" />
        </div>
        <div ref={calor} className="absolute inset-0 bg-gradient-to-t from-[#d99a6c] via-[#d99a6c]/60 to-transparent opacity-0" />
      </div>
      </div>

      <div ref={texto} className="pointer-events-none absolute inset-x-0 top-[max(3.9rem,9svh)] z-10 text-center transition-colors duration-700">
        <p className="aparece text-[clamp(1rem,2.2svh,1.2rem)] font-medium" style={atraso(0.5)}>
          Save the date
        </p>
        <h1 className="mt-[0.6svh] text-[min(14.4vw,8.2svh)] leading-[1.02] lg:text-[min(6.4vw,11svh)]">
          <span className="assinatura escreve block whitespace-nowrap px-[0.2em] lg:inline-block" style={atraso(0.8)}>
            {COUPLE.bride}
          </span>{" "}
          <span className="aparece block font-titulo text-[0.46em] italic leading-[1.1] lg:inline-block lg:px-[0.3em]" style={atraso(1.7)}>
            &amp;
          </span>{" "}
          <span className="assinatura escreve block whitespace-nowrap px-[0.2em] lg:inline-block" style={atraso(1.9)}>
            {COUPLE.groom}
          </span>
        </h1>
        <p className="aparece mt-[1.6svh] flex items-center justify-center gap-4 font-titulo text-[clamp(1.3rem,3.2svh,1.9rem)] leading-none tracking-[0.14em] before:h-px before:w-14 before:bg-current after:h-px after:w-14 after:bg-current" style={atraso(2.9)}>
          24.04.27
        </p>
        <p className="aparece mt-[1.2svh] text-[clamp(1rem,2.2svh,1.2rem)] font-medium" style={atraso(3.1)}>
          Prepare-se para o nosso grande dia!
        </p>
      </div>

      {/* de onde o fio dourado sai e por onde ele desvia da dica */}
      <span data-fio="ponto" className="absolute bottom-[17svh] left-1/2 h-px w-px" />
      <span data-fio="ponto" className="absolute bottom-[5svh] left-[90%] h-px w-px" />

      <p
        className={`pointer-events-none absolute inset-x-0 bottom-[max(1.4rem,3.4svh)] z-10 text-center text-[0.95rem] text-papel [text-shadow:0_1px_8px_rgb(19_11_34/0.95)] transition-opacity duration-1000 ${
          dica ? "opacity-100" : "opacity-0"
        }`}
      >
        {dica || DICA_LUA}
      </p>
      {/* a noite termina numa curva de papel, e a página clareia */}
      <svg viewBox="0 0 400 24" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-[2.2svh] w-full" aria-hidden="true">
        <path d="M0 24V14C90-4 180 26 270 12s100-8 130-2v14Z" fill="#fdfaf3" />
      </svg>
    </section>
  );
}
