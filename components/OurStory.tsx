import PhotoCarousel from "@/components/PhotoCarousel";
import Raspadinha from "@/components/Raspadinha";
import FolhasCaindo from "@/components/FolhasCaindo";
import Surge, { Titulo } from "@/components/Surge";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import { COUPLE_GALLERY } from "@/lib/gallery";

const PROPOSAL_VIDEO_ID = "zSEhNpHGfhI";
const LEGENDA = "mx-auto mt-4 w-fit text-center font-titulo text-xl text-ouro-escuro";

export default function OurStory() {
  return (
    <section id="historia" className="relative scroll-mt-14 overflow-hidden bg-gradient-to-b from-ceu via-papel to-creme pb-16 pt-10">
      <FolhasCaindo />
      <div className="relative z-[2] mx-auto max-w-5xl px-7 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
        <div data-fio="esq">
          <Titulo className="text-cafe">Nossa história</Titulo>
          <Surge atraso={120}>
            <p className="mt-7 max-w-prose text-[1.0625rem] leading-relaxed">
              Jéssica e Willian se conheceram através do trabalho, os dois do marketing, e o que
              começou como parceria profissional virou amizade sólida por seis meses antes de
              qualquer coisa acontecer. Foi só questão de tempo até a amizade virar certeza: em 24
              de julho de 2025, Willian pediu Jéssica em namoro. Menos de um ano depois, em 12 de
              junho de 2026, veio o pedido de casamento.
            </p>
          </Surge>
        </div>

        <figure className="mx-auto mt-12 w-[68vw] max-w-[20rem] lg:mt-0">
          <Surge de="zoom">
          <div data-fio="ponto" className="rounded-[10rem_10rem_1.8rem_1.8rem] bg-papel p-3 shadow-[0_18px_30px_-12px_rgb(58_42_28/0.35)]">
            <Raspadinha src="/images/pedido-de-namoro.jpg" alt="O pedido de namoro" />
          </div>
          </Surge>
          <figcaption data-fio="dir" className={LEGENDA}>O pedido de namoro</figcaption>
        </figure>
      </div>

      <figure className="relative z-[2] mt-14">
        <PhotoCarousel images={COUPLE_GALLERY} alt="Jéssica e Willian" />
        <figcaption data-fio="dir" className={LEGENDA}>Jéssica &amp; Willian</figcaption>
      </figure>

      <div className="relative z-[2] mx-auto mt-14 max-w-5xl px-7 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
        <Surge>
          <p data-fio="esq" className="max-w-prose text-[1.0625rem] leading-relaxed">
            Hoje são parceiros de verdade, dentro e fora de casa. Servem juntos à Igreja
            Católica, mantêm viva a tradição da &quot;quarta-love&quot; e nunca dispensam um bom
            motivo para sair pra comer. Como empresários, vivem com o coração acelerado entre
            sonhos grandes e aquele frio na barriga de quem se arrisca sempre. E é com essa mesma
            coragem que agora se preparam para o próximo grande passo: construir uma família
            juntos.
          </p>
        </Surge>
        <figure className="mx-auto mt-12 w-[68vw] max-w-[19rem] lg:mt-0">
          <div data-fio="ponto">
          <YouTubeEmbed videoId={PROPOSAL_VIDEO_ID} title="O pedido de casamento" className="rounded-3xl shadow-[0_18px_30px_-12px_rgb(58_42_28/0.45)]" />
          </div>
          <figcaption data-fio="dir" className={LEGENDA}>O pedido de casamento</figcaption>
        </figure>
      </div>
    </section>
  );
}
