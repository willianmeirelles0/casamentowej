"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type PhotoCarouselProps = { images: string[]; alt: string };

/** Fotos lado a lado, para arrastar com o dedo. O encaixe é nativo do navegador (scroll-snap). */
export default function PhotoCarousel({ images, alt }: PhotoCarouselProps) {
  const trilho = useRef<HTMLDivElement>(null);
  const [atual, setAtual] = useState(0);

  const passo = () => {
    const el = trilho.current!;
    const [a, b] = [el.children[0] as HTMLElement, el.children[1] as HTMLElement];
    return b.offsetLeft - a.offsetLeft;
  };
  const ir = (i: number) => {
    const alvo = (i + images.length) % images.length;
    trilho.current!.scrollTo({ left: alvo * passo(), behavior: Math.abs(alvo - atual) > 1 ? "auto" : "smooth" });
  };

  return (
    <div role="group" aria-label={`Fotos: ${alt}`}>
      <div
        ref={trilho}
        onScroll={(e) => setAtual(Math.round(e.currentTarget.scrollLeft / passo()))}
        className="trilho gap-3 px-[11vw] sm:px-[calc(50%-11rem)]"
      >
        {images.map((src, i) => (
          <div
            key={src}
            className={`relative aspect-[4/5] w-[78vw] overflow-hidden rounded-3xl bg-dourado/50 transition-transform duration-500 sm:w-[22rem] ${
              i === atual ? "" : "scale-[0.93]"
            }`}
          >
            <Image src={src} alt={`${alt} (${i + 1} de ${images.length})`} fill sizes="(max-width: 640px) 78vw, 352px" className="object-cover" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-5 text-vinho">
        <button type="button" onClick={() => ir(atual - 1)} aria-label="Foto anterior" className="grid h-12 w-12 place-items-center rounded-full border border-vinho/40 text-2xl leading-none">
          ‹
        </button>
        <span className="min-w-16 text-center text-base tabular-nums">
          {atual + 1} / {images.length}
        </span>
        <button type="button" onClick={() => ir(atual + 1)} aria-label="Próxima foto" className="grid h-12 w-12 place-items-center rounded-full border border-vinho/40 text-2xl leading-none">
          ›
        </button>
      </div>
    </div>
  );
}
