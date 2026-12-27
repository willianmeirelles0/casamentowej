"use client";

import Image from "next/image";
import { useRef } from "react";
import Surge from "@/components/Surge";
import { useAvancoScroll } from "@/lib/movimento";
import { CEREMONY } from "@/lib/wedding";

/** Caminho da igreja até a festa. Desenhado em 100 x 100 e esticado para a altura do bloco. */
const CAMINHO = "M50 0C50 9 22 12 22 26S78 40 78 54 30 66 30 78 50 90 50 100";

function Medalhao({ lado }: { lado: "esquerda" | "direita" }) {
  return (
    <div className="relative mx-auto aspect-[5/6] w-[62vw] max-w-[18rem] overflow-hidden rounded-[50%] border-[6px] border-papel shadow-[0_16px_28px_-10px_rgb(74_18_38/0.45)]">
      <Image
        src="/images/grande-dia.jpg"
        alt={lado === "esquerda" ? "Igreja São Bento" : "Mesa preparada para a recepção"}
        fill
        sizes="(max-width: 640px) 160vw, 700px"
        className="object-cover"
        style={{ objectPosition: lado === "esquerda" ? "17% 50%" : "86% 50%" }}
      />
    </div>
  );
}

export default function BigDay() {
  const estrada = useRef<HTMLDivElement>(null);
  const traco = useRef<SVGPathElement>(null);

  useAvancoScroll(
    estrada,
    (v) => {
      if (traco.current) traco.current.style.strokeDashoffset = String(1 - v);
    },
    0.8,
    0.55,
  );

  return (
    <section id="grande-dia" className="scroll-mt-14 overflow-hidden bg-gradient-to-b from-dourado to-poente pb-20 pt-14">
      <div className="mx-auto max-w-xl px-6">
        <Surge>
          <h2 className="titulo text-vinho">O grande dia</h2>
        </Surge>

        <div className="mt-12 text-center">
          <Surge desfoque={false}>
            <Medalhao lado="esquerda" />
            <h3 className="mt-5 font-titulo text-3xl text-vinho">Cerimônia</h3>
            <p className="mt-1 text-lg">
              {CEREMONY.time}, {CEREMONY.venueName}
            </p>
          </Surge>

          <div ref={estrada} className="relative my-5 grid min-h-[21rem] place-items-center">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <path d={CAMINHO} fill="none" stroke="#fbf8f1" strokeOpacity=".7" strokeWidth="12" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
              <path ref={traco} d={CAMINHO} pathLength={1} fill="none" stroke="#6b1e36" strokeWidth="3" strokeDasharray="1" strokeDashoffset="1" strokeLinecap="round" />
            </svg>
            <p className="relative max-w-[17rem] rounded-3xl bg-papel px-5 py-4 text-[1.0625rem] leading-relaxed shadow-[0_12px_24px_-14px_rgb(74_18_38/0.5)]">
              Logo após a cerimônia, sigam para a Casa da Serra Restaurante, a cerca de 12km da
              igreja, para celebrarmos juntos.
            </p>
          </div>

          <Surge desfoque={false}>
            <Medalhao lado="direita" />
            <h3 className="mt-5 font-titulo text-3xl text-vinho">Festa</h3>
            <p className="mt-1 text-lg">Logo após a cerimônia</p>
          </Surge>
        </div>
      </div>
    </section>
  );
}
