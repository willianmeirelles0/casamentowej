"use client";

import { useSyncExternalStore } from "react";
import CartaNoEnvelope from "@/components/CartaNoEnvelope";
import GiftCard from "@/components/GiftCard";
import { GIFTS } from "@/lib/gifts";
import { getServerSnapshot, getSnapshot, markGiftGiven, subscribe } from "@/lib/givenGiftsStore";

/** No computador, cartões com foto ou destaque ocupam a linha toda (e quem sobraria sozinho antes deles também). */
const larga = (i: number) => Boolean(GIFTS[i]?.featured || GIFTS[i]?.image);

export default function GiftList() {
  const givenIds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <section id="presentes" className="scroll-mt-14 bg-gradient-to-b from-lilas via-[#6d6aa3] via-60% to-noite pb-24 pt-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <CartaNoEnvelope>
          <h2 className="font-titulo text-[clamp(2.9rem,14vw,3.6rem)] font-medium italic leading-[0.92] tracking-[-0.025em] text-vinho">Lista de presentes</h2>
          <p className="mt-5 text-[1.0625rem] leading-relaxed">
            Sua presença já é o maior presente. Mas se quiser nos ajudar a começar essa nova
            fase com o pé direito (e com bom humor), separamos algumas cotas especiais.
          </p>
        </CartaNoEnvelope>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {GIFTS.map((gift, i) => (
            <div key={gift.id} className={larga(i) || (i % 2 === 0 && larga(i + 1)) ? "md:col-span-2" : ""}>
              <GiftCard gift={gift} given={givenIds.includes(gift.id)} onMarkGiven={markGiftGiven} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
