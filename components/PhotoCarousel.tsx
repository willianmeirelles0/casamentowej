"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Foto } from "@/lib/gallery";
import { menosMovimento } from "@/lib/movimento";

type PhotoCarouselProps = { images: Foto[]; alt: string };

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

  // passa sozinho enquanto está na tela; para de vez quando a pessoa assume o controle
  useEffect(() => {
    const el = trilho.current!;
    if (menosMovimento()) return;
    let relogio = 0;
    let mexeu = false;
    const assumir = () => {
      mexeu = true;
      clearInterval(relogio);
    };
    const grupo = el.parentElement!;
    grupo.addEventListener("pointerdown", assumir);
    grupo.addEventListener("keydown", assumir);
    const observador = new IntersectionObserver(
      ([e]) => {
        clearInterval(relogio);
        if (!e.isIntersecting || mexeu) return;
        relogio = window.setInterval(() => {
          const largura = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
          const proxima = Math.round(el.scrollLeft / largura) + 1;
          el.scrollTo({ left: (proxima % images.length) * largura, behavior: "smooth" });
        }, 3400);
      },
      { threshold: 0.4 },
    );
    observador.observe(el);
    return () => {
      clearInterval(relogio);
      grupo.removeEventListener("pointerdown", assumir);
      grupo.removeEventListener("keydown", assumir);
      observador.disconnect();
    };
  }, [images.length]);

  return (
    <div role="group" aria-label={`Fotos: ${alt}`}>
      <div
        ref={trilho}
        data-fio="ponto"
        onScroll={(e) => setAtual(Math.round(e.currentTarget.scrollLeft / passo()))}
        className="trilho gap-3 px-[11vw] sm:px-[calc(50%-11rem)]"
      >
        {images.map(({ src, corte = "50%" }, i) => (
          <div
            key={src}
            className={`relative aspect-[4/5] w-[78vw] overflow-hidden rounded-3xl bg-champanhe transition-transform duration-500 sm:w-[22rem] ${
              i === atual ? "" : "scale-[0.93]"
            }`}
          >
            <Image src={src} alt={`${alt} (${i + 1} de ${images.length})`} fill sizes="(max-width: 640px) 78vw, 352px" className="object-cover" style={{ objectPosition: `50% ${corte}` }} />
          </div>
        ))}
      </div>
      <div data-fio="dir" className="mx-auto mt-4 flex w-fit items-center justify-center gap-5 text-cafe">
        <button type="button" onClick={() => ir(atual - 1)} aria-label="Foto anterior" className="grid h-12 w-12 place-items-center rounded-full border border-ouro bg-papel text-2xl leading-none">
          ‹
        </button>
        <span className="min-w-16 text-center text-base font-medium tabular-nums">
          {atual + 1} / {images.length}
        </span>
        <button type="button" onClick={() => ir(atual + 1)} aria-label="Próxima foto" className="grid h-12 w-12 place-items-center rounded-full border border-ouro bg-papel text-2xl leading-none">
          ›
        </button>
      </div>
    </div>
  );
}
