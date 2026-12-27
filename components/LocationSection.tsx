import Image from "next/image";
import CeuAnoitecendo from "@/components/CeuAnoitecendo";
import Surge, { Titulo } from "@/components/Surge";
import { FUNDO_LOCAL } from "@/lib/anoitecer";
import { CEREMONY, RECEPTION } from "@/lib/wedding";

type LocalProps = {
  title: string;
  venueName: string;
  address: string;
  reference?: string;
  mapQuery: string;
  photo: string;
};

function CartaoLocal({ title, venueName, address, reference, mapQuery, photo }: LocalProps) {
  const busca = encodeURIComponent(mapQuery);
  return (
    <article data-fio="ponto" className="overflow-hidden rounded-[2rem] bg-papel shadow-[0_20px_36px_-18px_rgb(58_42_28/0.5)]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image src={photo} alt={venueName} fill sizes="(max-width: 768px) 92vw, 500px" className="paralaxe object-cover" />
      </div>
      <div className="px-6 pb-6 pt-5">
        <p className="text-base font-semibold text-ouro-escuro">{title}</p>
        <h3 className="font-titulo text-[1.7rem] leading-tight text-cafe">{venueName}</h3>
        <p className="mt-3 text-base leading-relaxed">
          {address}
          {reference && <span className="block text-tinta">({reference})</span>}
        </p>
        <iframe
          title={`Mapa: ${venueName}`}
          src={`https://www.google.com/maps?q=${busca}&output=embed`}
          className="mt-5 h-56 w-full rounded-2xl border-0 bg-ceu"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${busca}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-cafe px-6 text-base font-medium text-papel transition-colors hover:bg-cafe-fundo"
        >
          Como chegar
        </a>
      </div>
    </article>
  );
}

export default function LocationSection() {
  return (
    <section id="local" className="papel-grao grao-no-fim relative scroll-mt-14 pb-[23rem] pt-6" style={{ background: FUNDO_LOCAL }}>
      <div className="relative z-[2] mx-auto max-w-5xl px-4 sm:px-6">
        <div data-fio="dir" className="mx-auto w-fit px-3 text-center">
          <Titulo className="text-cafe">Local</Titulo>
        </div>
        <div className="mt-8 grid gap-7 md:grid-cols-2">
          <Surge de="esquerda">
            <CartaoLocal
              title="Cerimônia"
              venueName={CEREMONY.venueName}
              address={CEREMONY.address}
              mapQuery={CEREMONY.mapQuery}
              photo="/images/igreja-sao-bento.jpg"
            />
          </Surge>
          <Surge de="direita">
            <CartaoLocal
              title="Recepção"
              venueName={RECEPTION.venueName}
              address={RECEPTION.address}
              reference={RECEPTION.reference}
              mapQuery={RECEPTION.mapQuery}
              photo="/images/casa-da-serra.jpg"
            />
          </Surge>
        </div>
      </div>
      <CeuAnoitecendo />
      <span data-fio="ponto" className="absolute bottom-[12rem] left-[80%] h-px w-px" />
    </section>
  );
}
