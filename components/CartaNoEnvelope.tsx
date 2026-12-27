"use client";

import type { ReactNode } from "react";
import { Lacre } from "@/components/icons/Monograma";
import { useEntrou } from "@/components/Surge";

/** Envelope que se abre sozinho assim que aparece: a aba gira, a carta sobe inteira e o texto
 *  termina acima do bolso. O espaço final já fica reservado, então nada na página muda de lugar. */
export default function CartaNoEnvelope({ children }: { children: ReactNode }) {
  const [ref, entrou] = useEntrou("0px 0px -16% 0px");

  return (
    <div className={`envelope mx-auto w-full max-w-[23rem] ${entrou ? "aberto" : ""}`}>
      <div className="env-grupo">
        <div className="env-fundo" />
        <div className="env-aba" aria-hidden="true">
          <svg viewBox="0 0 368 150" className="block w-full drop-shadow-[0_4px_5px_rgb(15_8_28/0.35)]">
            <path d="M0 0H368L200 122q-16 12-32 0Z" fill="#efe6d5" />
            <path d="M14 5H354L196 117q-12 9-24 0Z" fill="none" stroke="#a98545" strokeOpacity=".6" />
          </svg>
          <Lacre className="absolute! left-1/2 top-[4.6rem] h-[5.4rem] w-[5.4rem] -translate-x-1/2 [backface-visibility:hidden]" />
        </div>
        <div className="env-recorte">
          <div className="env-carta mx-3 rounded-t-lg bg-papel px-5 pb-[10.2rem] pt-9 text-center">{children}</div>
        </div>
        <div ref={ref} className="env-bolso" aria-hidden="true">
          <svg viewBox="0 0 368 168" preserveAspectRatio="none" className="h-full w-full drop-shadow-[0_-3px_5px_rgb(15_8_28/0.25)]">
            <path d="M0 0 170 92v76H16a16 16 0 0 1-16-16Z" fill="#e3d7c0" />
            <path d="M368 0 198 92v76h154a16 16 0 0 0 16-16Z" fill="#ddd0b7" />
            <path d="M2 160 164 72q20-11 40 0l162 88q-4 8-14 8H16q-10 0-14-8Z" fill="#efe6d5" />
            <path d="M2 160 164 72q20-11 40 0l162 88" fill="none" stroke="#a98545" strokeOpacity=".55" />
          </svg>
        </div>
      </div>
    </div>
  );
}
