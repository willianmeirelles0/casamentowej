import Image from "next/image";
import Surge from "@/components/Surge";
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
    <article className="overflow-hidden rounded-[2rem] bg-papel shadow-[0_20px_36px_-18px_rgb(74_18_38/0.5)]">
      <div className="relative aspect-[16/10]">
        <Image src={photo} alt={venueName} fill sizes="(max-width: 768px) 92vw, 500px" className="object-cover" />
      </div>
      <div className="px-6 pb-6 pt-5">
        <p className="text-base">{title}</p>
        <h3 className="font-titulo text-[1.9rem] leading-tight text-vinho">{venueName}</h3>
        <p className="mt-3 text-base leading-relaxed">
          {address}
          {reference && <span className="block text-tinta/75">({reference})</span>}
        </p>
        <iframe
          title={`Mapa: ${venueName}`}
          src={`https://www.google.com/maps?q=${busca}&output=embed`}
          className="mt-5 h-56 w-full rounded-2xl border-0 bg-manha"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${busca}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-vinho px-6 text-base font-medium text-papel transition-colors hover:bg-vinho-fundo"
        >
          Como chegar
        </a>
      </div>
    </article>
  );
}

export default function LocationSection() {
  return (
    <section id="local" className="scroll-mt-14 bg-gradient-to-b from-poente to-lilas pb-20 pt-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Surge className="px-2">
          <h2 className="titulo text-vinho-fundo">Local</h2>
        </Surge>
        <div className="mt-10 grid gap-7 md:grid-cols-2">
          <Surge desfoque={false}>
            <CartaoLocal
              title="Cerimônia"
              venueName={CEREMONY.venueName}
              address={CEREMONY.address}
              mapQuery={CEREMONY.mapQuery}
              photo="/images/igreja-sao-bento.jpg"
            />
          </Surge>
          <Surge desfoque={false}>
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
    </section>
  );
}
