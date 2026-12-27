"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import CartaNoEnvelope from "@/components/CartaNoEnvelope";
import GiftCard from "@/components/GiftCard";
import Surge from "@/components/Surge";
import { FUNDO_PRESENTES } from "@/lib/anoitecer";
import { GIFTS } from "@/lib/gifts";
import { getServerSnapshot, getSnapshot, markGiftGiven, subscribe } from "@/lib/givenGiftsStore";

/** No computador (duas colunas), quais cartões ocupam a linha toda: os marcados e quem ficaria
 *  sozinho logo antes de um deles. */
const LARGOS = (() => {
  let coluna = 0;
  return GIFTS.map((g, i) => {
    const larga = (x?: (typeof GIFTS)[number]) => !x || Boolean(x.featured || x.wide);
    if (larga(g) || (coluna === 0 && larga(GIFTS[i + 1]))) {
      coluna = 0;
      return true;
    }
    coluna = 1 - coluna;
    return false;
  });
})();

export default function GiftList() {
  const givenIds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <section id="presentes" className="papel-grao grao-no-inicio relative -mt-2 scroll-mt-14 overflow-hidden pb-20 pt-8" style={{ background: FUNDO_PRESENTES }}>
      <div className="estrelas absolute inset-0" aria-hidden="true" />
      <span className="cadente left-[8%] top-24" style={{ "--ini": "1.5s" } as CSSProperties} aria-hidden="true" />
      <span className="cadente left-[30%] top-[46%]" style={{ "--ini": "6s" } as CSSProperties} aria-hidden="true" />
      <div className="relative z-[2] mx-auto max-w-5xl px-4 sm:px-6">
        <div data-fio="ponto">
        <CartaNoEnvelope>
          <h2 className="font-titulo text-[clamp(2.3rem,10.6vw,2.9rem)] leading-[1.05] tracking-[-0.02em] text-cafe">Lista de presentes</h2>
          <p className="mt-5 text-balance font-titulo text-[1.3rem] leading-snug text-ouro-escuro">O nosso maior presente é a sua presença.</p>
          <p className="mt-4 text-pretty text-[1.0625rem] leading-relaxed">
            É você que queremos ao nosso lado nesse dia! De forma simbólica, caso queira nos ajudar
            a começar essa nova fase com o pé direito, deixamos abaixo algumas cotas especiais,
            escolhidas com muito carinho (e bom humor).
          </p>
        </CartaNoEnvelope>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {GIFTS.map((gift, i) => (
            <div key={gift.id} data-fio={i % 2 ? "esq-meio" : "dir-meio"} className={LARGOS[i] ? "md:col-span-2" : ""}>
              <Surge de={i % 2 ? "esquerda" : "direita"} className="h-full">
                <GiftCard gift={gift} largo={LARGOS[i]} given={givenIds.includes(gift.id)} onMarkGiven={markGiftGiven} />
              </Surge>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
