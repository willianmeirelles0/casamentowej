import type { CSSProperties } from "react";
import RsvpForm from "@/components/RsvpForm";
import Surge, { Titulo } from "@/components/Surge";
import { CONTACT, COUPLE_LABEL, RSVP_DEADLINE_LABEL, whatsappLink } from "@/lib/wedding";

export default function RsvpSection() {
  return (
    <section id="confirmar-presenca" className="relative scroll-mt-14 bg-gradient-to-b from-noite to-madrugada pb-20 pt-10 text-papel">
      {/* o recorte fica só no céu: a lista de sugestões do formulário pode passar da borda da seção */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="estrelas piscam absolute inset-0" />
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
            Pedimos que confirme até <strong className="font-semibold text-ouro-claro">{RSVP_DEADLINE_LABEL ?? "a data combinada"}</strong>. Basta uma pessoa do convite responder por todos.
          </p>
        </Surge>

        {/* sem inclinar nem recortar: a lista de sugestões precisa sair do cartão */}
        <Surge className="relative z-10 mt-9">
          <div className="rounded-3xl border border-ouro-claro/70 bg-papel px-5 py-8 text-tinta shadow-[0_30px_60px_-30px_rgb(0_0_0/0.9)] sm:px-8">
            <RsvpForm />
          </div>
        </Surge>

        {CONTACT && (
          <Surge className="mt-10 text-center">
            <p>
              Ficou com alguma dúvida? Fale com a {CONTACT.name} {CONTACT.role}:
            </p>
            <a
              href={whatsappLink(CONTACT.whatsapp, `Oi, ${CONTACT.name}! Tenho uma dúvida sobre o casamento de ${COUPLE_LABEL}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full border border-ouro-claro px-6 text-sm font-semibold uppercase tracking-[0.14em] text-ouro-claro transition-colors hover:bg-ouro-claro hover:text-noite"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.8 11.9 11.9 0 004.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
              </svg>
              WhatsApp {CONTACT.whatsappLabel}
            </a>
          </Surge>
        )}
      </div>
    </section>
  );
}
