"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import Countdown from "@/components/Countdown";
import { CachoUva, FolhaParreira } from "@/components/icons/Parreira";
import { menosMovimento } from "@/lib/movimento";

const GIRO_BASE = 5; // graus por segundo

/** Contador dentro de uma moldura de parreira que gira sozinha, acelera com a rolagem da página
 *  e pode ser girada com o dedo. Os números ficam parados. */
export default function Roleta() {
  const caixa = useRef<HTMLDivElement>(null);
  const aro = useRef<SVGSVGElement>(null);
  const angulo = useRef(0);
  const velocidade = useRef(GIRO_BASE);
  const dedo = useRef<{ a: number; t: number } | null>(null);

  // girar por transform do CSS move uma camada pronta; redesenhar o SVG a cada quadro pesava no celular
  const girar = () => {
    if (aro.current) aro.current.style.transform = `rotate(${angulo.current.toFixed(2)}deg)`;
  };

  useEffect(() => {
    const el = caixa.current!;
    if (menosMovimento()) return;
    let quadro = 0;
    let antes = 0;
    let rolagem = window.scrollY;
    const passo = (agora: number) => {
      const dt = Math.min(0.05, (agora - (antes || agora)) / 1000);
      antes = agora;
      const y = window.scrollY;
      if (!dedo.current) {
        velocidade.current += (y - rolagem) * 0.35;
        velocidade.current += (GIRO_BASE - velocidade.current) * Math.min(1, dt * 1.5);
        angulo.current += velocidade.current * dt;
      }
      rolagem = y;
      girar();
      quadro = requestAnimationFrame(passo);
    };
    const observador = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(quadro);
      antes = 0;
      rolagem = window.scrollY;
      if (e.isIntersecting) quadro = requestAnimationFrame(passo);
    });
    observador.observe(el);
    return () => {
      observador.disconnect();
      cancelAnimationFrame(quadro);
    };
  }, []);

  const anguloDo = (e: PointerEvent) => {
    const r = caixa.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  const aoMover = (e: PointerEvent) => {
    if (!dedo.current) return;
    const a = anguloDo(e);
    const delta = ((a - dedo.current.a + 540) % 360) - 180;
    const dt = Math.max(8, e.timeStamp - dedo.current.t) / 1000;
    angulo.current += delta;
    velocidade.current = Math.max(-900, Math.min(900, velocidade.current * 0.6 + (delta / dt) * 0.4));
    dedo.current = { a, t: e.timeStamp };
    girar();
  };
  const soltar = () => (dedo.current = null);

  return (
    <section className="relative flex flex-col items-center gap-10 bg-gradient-to-b from-papel to-ceu px-4 pb-14 pt-20">
      {/* o fio dourado nasce aqui, logo abaixo da abertura */}
      <span data-fio="ponto" className="absolute inset-x-0 top-0 z-[2] mx-auto h-2.5 w-2.5 rotate-45 bg-ouro" aria-hidden="true" />
      <div
        ref={caixa}
        data-fio="ponto"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dedo.current = { a: anguloDo(e), t: e.timeStamp };
        }}
        onPointerMove={aoMover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        className="relative z-[2] grid aspect-square w-[min(94vw,29rem)] cursor-grab touch-pan-y select-none place-items-center active:cursor-grabbing"
      >
        <div className="absolute inset-[1%] rounded-full bg-papel shadow-[0_18px_40px_-6px_rgb(58_42_28/0.38)]" />
        <svg ref={aro} viewBox="0 0 400 400" className="absolute inset-0 h-full w-full will-change-transform" aria-hidden="true">
          <circle cx="200" cy="200" r="188" fill="#5b4129" />
          <path d={RAMO} fill="none" stroke="#b8955a" strokeWidth="1.6" />
          {Array.from({ length: 18 }, (_, i) => {
            const base = `rotate(${i * 20} 200 200)`;
            return i % 3 === 2 ? (
              <CachoUva key={i} transform={`${base} translate(200 38) scale(1.35)`} cor="#d9bc7c" nervura="#5b4129" />
            ) : (
              <FolhaParreira key={i} transform={`${base} translate(200 ${i % 3 ? 45 : 31}) rotate(${i % 3 ? 160 : 12}) scale(.98)`} cor="#e9d3a1" nervura="#5b4129" />
            );
          })}
        </svg>
        <div className="absolute inset-[15.25%] rounded-full bg-papel p-[1.5%]">
          <div className="h-full w-full rounded-full border-[1.5px] border-ouro" />
        </div>
        <div className="pointer-events-none relative">
          <Countdown />
        </div>
      </div>

      <a href="#historia" data-fio="ponto" className="relative z-[2] flex min-h-12 items-center rounded-full border border-ouro bg-papel px-8 text-base font-semibold text-cafe transition-colors hover:bg-cafe hover:text-papel">
        Explore o site
      </a>
    </section>
  );
}

const RAMO = (() => {
  const pontos = Array.from({ length: 181 }, (_, i) => {
    const a = (i / 180) * Math.PI * 2;
    const r = 163 + Math.sin(a * 9) * 9;
    return `${(200 + Math.cos(a) * r).toFixed(1)} ${(200 + Math.sin(a) * r).toFixed(1)}`;
  });
  return `M${pontos.join("L")}Z`;
})();
