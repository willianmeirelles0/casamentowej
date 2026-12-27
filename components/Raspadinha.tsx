"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";

type RaspadinhaProps = { src: string; alt: string; className?: string };

const RAIO = 24;
const LIMITE = 0.45; // com 45% raspado, o resto se desfaz sozinho

/** Foto escondida sob uma camada que se raspa com o dedo. */
export default function Raspadinha({ src, alt, className = "" }: RaspadinhaProps) {
  const tela = useRef<HTMLCanvasElement>(null);
  const ultimo = useRef<[number, number] | null>(null);
  const [revelada, setRevelada] = useState(false);

  useEffect(() => {
    const c = tela.current!;
    const pintar = () => {
      const { clientWidth: l, clientHeight: a } = c;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = l * dpr;
      c.height = a * dpr;
      const ctx = c.getContext("2d")!;
      ctx.scale(dpr, dpr);
      const g = ctx.createLinearGradient(0, 0, l, a);
      g.addColorStop(0, "#6b7d4b");
      g.addColorStop(0.5, "#8a9a63");
      g.addColorStop(1, "#55683a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, l, a);
      // riscos finos, como a tinta metálica de uma raspadinha
      ctx.strokeStyle = "rgb(255 255 255 / 0.1)";
      for (let x = -a; x < l; x += 7) {
        ctx.beginPath();
        ctx.moveTo(x, a);
        ctx.lineTo(x + a, 0);
        ctx.stroke();
      }
      ctx.fillStyle = "#fbf8f1";
      ctx.textAlign = "center";
      const fonte = getComputedStyle(document.documentElement).getPropertyValue("--font-bodoni");
      ctx.font = `italic 500 ${Math.round(l * 0.115)}px ${fonte || "serif"}`;
      ctx.fillText("Raspe para", l / 2, a / 2 - 2);
      ctx.fillText("revelar", l / 2, a / 2 + l * 0.115);
    };
    void document.fonts.ready.then(pintar);
  }, []);

  const raspar = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = tela.current!;
    const ctx = c.getContext("2d")!;
    const r = c.getBoundingClientRect();
    const p: [number, number] = [e.clientX - r.left, e.clientY - r.top];
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "#000"; // opaco: a transparência do traço vira a força da borracha
    ctx.lineCap = "round";
    ctx.lineWidth = RAIO * 2;
    ctx.beginPath();
    ctx.moveTo(...(ultimo.current ?? p));
    ctx.lineTo(p[0] + 0.01, p[1]);
    ctx.stroke();
    ultimo.current = p;
  };

  const conferir = () => {
    ultimo.current = null;
    const c = tela.current!;
    const dados = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let vazios = 0;
    let total = 0;
    for (let i = 3; i < dados.length; i += 4 * 37) {
      total++;
      if (dados[i] === 0) vazios++;
    }
    if (vazios / total > LIMITE) setRevelada(true);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-[9.4rem_9.4rem_1.2rem_1.2rem]">
        <Image src={src} alt={revelada ? alt : ""} fill sizes="(max-width: 640px) 70vw, 340px" className={`object-cover transition-transform duration-[1400ms] ease-out ${revelada ? "scale-100" : "scale-[1.08]"}`} />
        <canvas
          ref={tela}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            raspar(e);
          }}
          onPointerMove={(e) => ultimo.current && raspar(e)}
          onPointerUp={conferir}
          onPointerCancel={conferir}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full cursor-pointer touch-none transition-opacity duration-1000 ${revelada ? "pointer-events-none opacity-0" : ""}`}
        />
      </div>
      {!revelada && (
        <button
          type="button"
          onClick={() => setRevelada(true)}
          className="sr-only focus:not-sr-only focus:absolute focus:bottom-3 focus:left-1/2 focus:-translate-x-1/2 focus:rounded-full focus:bg-papel focus:px-4 focus:py-2"
        >
          Revelar foto
        </button>
      )}
    </div>
  );
}
