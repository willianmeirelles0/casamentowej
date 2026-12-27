import Image from "next/image";
import FolhasCaindo from "@/components/FolhasCaindo";
import Surge, { Titulo } from "@/components/Surge";
import { CEREMONY } from "@/lib/wedding";

type MedalhaoProps = { src: string; alt: string; sizes: string; posicao?: string };

function Medalhao({ src, alt, sizes, posicao = "50% 50%" }: MedalhaoProps) {
  return (
    <div data-fio="ponto" className="mx-auto w-fit rounded-[50%] border border-ouro bg-papel p-2 shadow-[0_18px_34px_-14px_rgb(58_42_28/0.45)]">
      <div className="relative aspect-[5/6] w-[62vw] max-w-[18rem] overflow-hidden rounded-[50%]">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="paralaxe object-cover"
          style={{ objectPosition: posicao }}
        />
      </div>
    </div>
  );
}

export default function BigDay() {
  return (
    <section id="grande-dia" className="relative scroll-mt-14 overflow-hidden bg-gradient-to-b from-creme via-papel to-creme pb-8 pt-10">
      <FolhasCaindo quantas={5} />
      <div className="relative z-[2] mx-auto max-w-xl px-7">
        <div data-fio="dir">
          <Titulo className="text-cafe">O grande dia</Titulo>
        </div>

        <div className="mt-10 text-center">
          <Surge de="esquerda">
            <Medalhao src="/images/cerimonia-aquarela.jpg" alt="Interior da Igreja São Bento, com o lustre, os vitrais e o altar ao fundo" sizes="(max-width: 640px) 75vw, 340px" />
          </Surge>
          <Surge className="mx-auto w-fit">
            <div data-fio="dir">
              <h3 className="mt-6 font-titulo text-[1.9rem] text-cafe">Cerimônia</h3>
              <p className="mt-1 text-lg">
                {CEREMONY.time}, {CEREMONY.venueName}
              </p>
            </div>
          </Surge>

          <span data-fio="ponto" className="ml-[12%] mt-8 block h-10 w-px" />
          <Surge de="direita">
            <p data-fio="ponto" className="mx-auto max-w-[18.5rem] rounded-3xl border border-ouro/60 bg-papel px-6 py-5 text-[1.0625rem] leading-relaxed shadow-[0_14px_26px_-16px_rgb(58_42_28/0.45)]">
              Logo após a cerimônia, sigam para a Casa da Serra Restaurante, a cerca de 12km da
              igreja, para celebrarmos juntos.
            </p>
          </Surge>
          <span data-fio="ponto" className="mb-8 ml-[88%] block h-10 w-px" />

          <Surge de="direita">
            <Medalhao src="/images/grande-dia.jpg" alt="Mesa preparada para a recepção" sizes="(max-width: 640px) 180vw, 800px" posicao="86% 50%" />
          </Surge>
          <Surge className="mx-auto w-fit">
            <div data-fio="esq">
              <h3 className="mt-6 font-titulo text-[1.9rem] text-cafe">Festa</h3>
              <p className="mt-1 text-lg">Logo após a cerimônia</p>
            </div>
          </Surge>
        </div>
      </div>
    </section>
  );
}
