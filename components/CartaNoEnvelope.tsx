"use client";

import { useRef, type ReactNode } from "react";
import { useAvancoScroll } from "@/lib/movimento";

/** Carta que sai do envelope conforme a página rola. O espaço da carta já fica reservado, então
 *  nada na página muda de lugar. */
export default function CartaNoEnvelope({ children }: { children: ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null);
  const carta = useRef<HTMLDivElement>(null);

  useAvancoScroll(
    caixa,
    (v) => {
      if (carta.current) carta.current.style.transform = `translate3d(0,${(1 - v) * 62}%,0)`;
    },
    0.8,
    0.75,
  );

  return (
    <div ref={caixa} className="relative mx-auto w-full max-w-sm overflow-hidden px-3 pt-2">
      <div className="absolute inset-x-0 bottom-0 h-48 rounded-b-2xl bg-[#8d3a52]" />
      <div ref={carta} className="relative mx-3 bg-papel px-6 pb-40 pt-9 text-center shadow-[0_-6px_24px_rgb(74_18_38/0.22)]">
        {children}
      </div>
      <svg viewBox="0 0 384 192" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-48 w-full drop-shadow-[0_-3px_5px_rgb(74_18_38/0.28)]" aria-hidden="true">
        <path d="M0 0 192 112 384 0V176a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16Z" fill="#a34c65" />
        <path d="M0 186 170 88q22-14 44 0l170 98" fill="none" stroke="#7d2c45" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
