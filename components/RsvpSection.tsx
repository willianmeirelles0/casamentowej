"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Estrelinhas from "@/components/Estrelinhas";
import RsvpForm from "@/components/RsvpForm";
import Surge, { Titulo } from "@/components/Surge";
import { dataPorExtenso, RSVP_DEADLINE } from "@/lib/wedding";

const ESTRELAS = [
  [88, 5, 13],
  [20, 9, 10],
  [77, 15, 9],
  [93, 24, 11],
  [12, 91, 11],
  [84, 94, 13],
];

const PRAZO = dataPorExtenso(RSVP_DEADLINE);

/** no-prazo: todos confirmam. encerrado: ninguém confirma. reaberto: o prazo geral passou, mas há
 *  convites novos com data própria na planilha. O servidor confere o prazo de novo no envio. */
type Situacao = "no-prazo" | "encerrado" | "reaberto";

function useSituacao(): Situacao {
  const [situacao, setSituacao] = useState<Situacao>("no-prazo");
  useEffect(() => {
    if (Date.now() <= RSVP_DEADLINE) return;
    fetch("/api/rsvp")
      .then((res) => (res.ok ? res.json() : { aberto: true }))
      .catch(() => ({ aberto: true }))
      .then((dados) => setSituacao(dados.aberto ? "reaberto" : "encerrado"));
  }, []);
  return situacao;
}

export default function RsvpSection() {
  const situacao = useSituacao();

  return (
    <section id="confirmar-presenca" className="relative -mt-px scroll-mt-14 bg-noite pb-20 pt-10 text-papel">
      {/* o recorte fica só no céu: a lista de sugestões do formulário pode passar da borda da seção */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="estrelas absolute inset-0" />
        <Estrelinhas lista={ESTRELAS} />
        <span className="cadente left-[12%] top-16" style={{ "--ini": "3s" } as CSSProperties} />
      </div>
      <div className="relative z-[2] mx-auto max-w-xl px-5">
        <header className="flex flex-col items-center gap-3 text-center">
          <div data-fio="esq" className="flex w-full flex-col items-center gap-3">
            <p className="text-sm font-semibold uppercase tracking-[0.32em] text-ouro-claro">RSVP</p>
            <Titulo className="text-[clamp(2.2rem,10vw,3.2rem)]!">Confirme sua presença</Titulo>
          </div>
          {/* o fio dourado termina aqui e acende o coração */}
          <div data-fio="fim" className="mt-4 px-2" aria-hidden="true">
            <svg id="fio-fim" viewBox="0 0 24 24" className="h-7 w-7 fill-ouro/50 transition-all duration-700 [&.aceso]:scale-125 [&.aceso]:fill-ouro-claro [&.aceso]:drop-shadow-[0_0_9px_rgb(255_220_140/0.9)]">
              <path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.9 4.5 6.6 4.5c2.2 0 3.7 1.2 5.4 3.2 1.7-2 3.2-3.2 5.4-3.2 3.7 0 5.7 4.1 4.2 7.4C19.5 16.4 12 21 12 21z" />
            </svg>
          </div>
        </header>

        <Surge>
          <p className="mt-7 text-center text-[1.0625rem] leading-relaxed sm:text-lg">
            {situacao === "no-prazo" && (
              <>
                Pedimos que confirme até <strong className="font-semibold text-ouro-claro">{PRAZO}</strong>.{" "}
              </>
            )}
            {situacao !== "encerrado" && "Basta uma pessoa do convite responder por todos."}
          </p>
        </Surge>

        {/* sem inclinar nem recortar: a lista de sugestões precisa sair do cartão */}
        <Surge className="relative z-10 mt-9">
          <div className="rounded-3xl border border-ouro-claro/70 bg-papel px-5 py-8 text-tinta shadow-[0_30px_60px_-30px_rgb(0_0_0/0.9)] sm:px-8">
            {situacao === "encerrado" ? (
              <div role="status" className="py-4 text-center">
                <p className="font-titulo text-[1.7rem] leading-tight text-cafe">Confirmações encerradas</p>
                <p className="mx-auto mt-4 max-w-sm text-[1.0625rem] leading-relaxed">O prazo para confirmar presença terminou em {PRAZO}.</p>
              </div>
            ) : (
              <RsvpForm />
            )}
          </div>
        </Surge>

        <p className="mt-9 text-center text-[1.0625rem]">Dúvidas? Fale conosco</p>
      </div>
    </section>
  );
}
