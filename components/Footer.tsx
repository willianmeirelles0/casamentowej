import Monograma, { Losango } from "@/components/icons/Monograma";

/** Madrugada: a noite clareando de leve atrás da serra, fechando o dia que começou na abertura. */
export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(180deg,var(--madrugada)_0%,#21153a_48%,#4d3a5e_74%,#c5a273_100%)] pb-40 pt-6 text-papel">
      <div className="estrelas piscam absolute inset-x-0 top-0 h-64" aria-hidden="true" />
      <div className="relative mx-auto max-w-xl px-6 text-center">
        <Monograma className="reluz mx-auto h-28" reforco={4} />
        <p className="assinatura mt-6 text-[clamp(2.7rem,12vw,3.8rem)] leading-[1.05] text-ouro-claro">
          Com amor,
          <br />
          Jéssica &amp; Willian
        </p>
        <Losango className="mx-auto mt-6 w-40 text-ouro-claro" />
        <p className="mt-6 text-[1.0625rem]">Dúvidas? Fale com a gente.</p>
        <p className="mt-2 text-[1.0625rem]">24 de abril de 2027, Bento Gonçalves, RS</p>
      </div>
      <svg viewBox="0 0 400 110" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-28 w-full" aria-hidden="true">
        <path d="M0 52C60 22 110 58 170 38s110-26 230 14v58H0Z" fill="#43305a" />
        <path d="M0 78C80 52 140 88 220 70s120-16 180 4v36H0Z" fill="#1d1230" />
      </svg>
    </footer>
  );
}
