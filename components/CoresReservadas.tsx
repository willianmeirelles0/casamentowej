import Image from "next/image";
import Surge, { Titulo } from "@/components/Surge";

const GRUPOS = [
  { nome: "Madrinhas", tom: "Marrom café", cor: "#49271b", src: "/images/madrinhas.jpg", alt: "Três madrinhas com vestidos longos marrom café, cada um de um modelo", de: "esquerda" },
  { nome: "Damas de honra", tom: "Terracota queimado", cor: "#aa543b", src: "/images/damas.jpg", alt: "Três damas de honra com vestidos longos terracota, cada um de um modelo", de: "direita" },
] as const;

const CLAROS = [
  ["Branco", "#ffffff"],
  ["Off-white", "#f8f3e6"],
  ["Nude", "#ecd3bf"],
  ["Bege", "#e2d1b3"],
  ["Amarelo claro", "#fbf0bd"],
];

export default function CoresReservadas() {
  return (
    <section id="cores" className="relative -mt-px scroll-mt-14 overflow-hidden bg-gradient-to-b from-creme via-papel to-creme pb-8 pt-10">
      <div className="relative z-[2] mx-auto max-w-2xl px-7 text-center">
        <div data-fio="dir">
          <Titulo className="text-cafe">Cores reservadas</Titulo>
          <Surge atraso={120}>
            <p className="mt-6 text-pretty text-[1.0625rem] leading-relaxed">
              Cada detalhe desse dia foi pensado com muito carinho, inclusive as cores de quem estará
              ao nosso lado no altar.
            </p>
            <p className="mt-4 text-pretty text-[1.0625rem] leading-relaxed">
              Por isso, pedimos gentilmente às nossas convidadas que deixem estes tons para elas:{" "}
              <strong className="font-semibold">qualquer tom de marrom</strong>, das madrinhas, e{" "}
              <strong className="font-semibold">qualquer tom de terracota</strong>, das damas de honra.
            </p>
          </Surge>
        </div>

        <div data-fio="ponto" className="-mx-3 mt-9 grid grid-cols-2 gap-3 sm:mx-0 sm:gap-6">
          {GRUPOS.map((g) => (
            <Surge key={g.nome} de={g.de} className="h-full">
              <article className="h-full overflow-hidden rounded-[1.6rem] border border-ouro/50 bg-papel pb-5 shadow-[0_16px_30px_-16px_rgb(58_42_28/0.45)]">
                <div className="relative aspect-[4/5]">
                  <Image src={g.src} alt={g.alt} fill sizes="(max-width: 640px) 46vw, 300px" className="object-cover" />
                </div>
                <span className="mx-auto mt-3 block h-11 w-11 rounded-full ring-1 ring-ouro ring-offset-[3px] ring-offset-papel" style={{ background: g.cor }} aria-hidden="true" />
                <h3 className="mt-3 px-2 font-titulo text-[1.2rem] leading-tight text-cafe sm:text-[1.5rem]">{g.nome}</h3>
                <p className="mt-1 px-2 text-base leading-snug">{g.tom}</p>
              </article>
            </Surge>
          ))}
        </div>

        <Surge className="mt-3 sm:mt-6">
          <div data-fio="ponto" className="-mx-3 rounded-[1.6rem] border border-ouro/50 bg-papel px-4 py-6 shadow-[0_16px_30px_-16px_rgb(58_42_28/0.45)] sm:mx-0 sm:px-8">
            <p className="text-balance font-titulo text-[1.2rem] leading-snug text-cafe sm:text-[1.4rem]">E o branco e o off-white, é claro, ficam com os noivos. 🤍</p>
            <ul className="mt-5 grid grid-cols-5 gap-1">
              {CLAROS.map(([nome, cor]) => (
                <li key={nome} className="flex flex-col items-center gap-2 text-[0.84rem] leading-tight">
                  <span className="h-10 w-10 rounded-full border border-ouro/70" style={{ background: cor }} aria-hidden="true" />
                  {nome}
                </li>
              ))}
            </ul>
            <p className="mx-auto mt-5 max-w-md text-pretty text-base leading-relaxed">
              Nude, bege e amarelo claro também entram aqui, porque nas fotos parecem brancos.
            </p>
          </div>
        </Surge>

        <Surge className="mx-auto mt-8 w-fit">
          <p data-fio="esq" className="font-titulo text-[1.25rem] leading-snug text-ouro-escuro">
            Todas as outras cores
            <br />
            são muito bem-vindas!
          </p>
        </Surge>
      </div>
    </section>
  );
}
