import { RamoParreira } from "@/components/icons/Parreira";

/** Madrugada: o céu da noite clareando no horizonte, fechando o dia que começou na abertura. */
export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(180deg,var(--noite)_0%,var(--madrugada)_30%,#2c2f66_62%,#a8708f_86%,#f0b48c_100%)] pb-44 pt-10 text-papel">
      <div className="estrelas absolute inset-x-0 top-0 h-80" aria-hidden="true" />
      <div className="relative mx-auto max-w-xl px-6 text-center">
        <RamoParreira className="mx-auto w-44" folha="#aab685" uva="#d99ab0" />
        <p className="mt-6 font-titulo text-balance text-[clamp(2.3rem,10.5vw,3.4rem)] italic leading-[1] tracking-[-0.02em]">Com amor, Jéssica &amp; Willian</p>
        <p className="mt-6 text-base">Dúvidas? Fale com a gente.</p>
        <p className="mt-2 text-base text-papel/80">24 de abril de 2027, Bento Gonçalves, RS</p>
      </div>
      <svg viewBox="0 0 400 110" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-28 w-full" aria-hidden="true">
        <path d="M0 52C60 22 110 58 170 38s110-26 230 14v58H0Z" fill="#5a4173" />
        <path d="M0 78C80 52 140 88 220 70s120-16 180 4v36H0Z" fill="#2b2350" />
      </svg>
    </footer>
  );
}
