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
  const aro = useRef<SVGGElement>(null);
  const angulo = useRef(0);
  const velocidade = useRef(GIRO_BASE);
  const dedo = useRef<{ a: number; t: number } | null>(null);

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
      aro.current?.setAttribute("transform", `rotate(${angulo.current.toFixed(2)} 200 200)`);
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
    aro.current?.setAttribute("transform", `rotate(${angulo.current.toFixed(2)} 200 200)`);
  };
  const soltar = () => (dedo.current = null);

  return (
    <section className="flex flex-col items-center gap-10 bg-gradient-to-b from-papel to-manha px-4 pb-20 pt-16">
      <div
        ref={caixa}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dedo.current = { a: anguloDo(e), t: e.timeStamp };
        }}
        onPointerMove={aoMover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        className="relative grid aspect-square w-[min(94vw,29rem)] cursor-grab touch-pan-y select-none place-items-center active:cursor-grabbing"
      >
        <svg viewBox="0 0 400 400" className="absolute inset-0 drop-shadow-[0_18px_26px_rgb(74_18_38/0.28)]" aria-hidden="true">
          <circle cx="200" cy="200" r="196" fill="#fbf8f1" />
          <g ref={aro}>
            <circle cx="200" cy="200" r="188" fill="#6b1e36" />
            <path d={RAMO} fill="none" stroke="#c9a7a0" strokeWidth="1.6" />
            {Array.from({ length: 18 }, (_, i) => {
              const base = `rotate(${i * 20} 200 200)`;
              return i % 3 === 2 ? (
                <CachoUva key={i} transform={`${base} translate(200 38) scale(1.35)`} cor="#e7b9a2" nervura="#6b1e36" />
              ) : (
                <FolhaParreira key={i} transform={`${base} translate(200 ${i % 3 ? 45 : 31}) rotate(${i % 3 ? 160 : 12}) scale(.98)`} cor="#f6eadb" nervura="#6b1e36" />
              );
            })}
          </g>
          <circle cx="200" cy="200" r="139" fill="#fbf8f1" />
          <circle cx="200" cy="200" r="133" fill="none" stroke="#6b1e36" strokeWidth="1" />
        </svg>
        <div className="pointer-events-none relative">
          <Countdown />
        </div>
      </div>

      <a href="#historia" className="flex min-h-11 items-center rounded-full border border-vinho/40 px-7 text-base font-medium text-vinho transition-colors hover:bg-vinho hover:text-papel">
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
