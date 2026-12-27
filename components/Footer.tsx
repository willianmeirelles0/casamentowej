import Estrelinhas from "@/components/Estrelinhas";
import Monograma, { Losango } from "@/components/icons/Monograma";

const ESTRELAS = [
  [10, 12, 13],
  [85, 20, 11],
  [22, 34, 9],
  [92, 55, 12],
  [6, 66, 10],
  [80, 90, 13],
  [30, 93, 9],
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden -mt-px bg-noite pb-20 pt-6 text-papel">
      <div className="estrelas absolute inset-0" aria-hidden="true" />
      <Estrelinhas lista={ESTRELAS} />
      <div className="relative mx-auto max-w-xl px-6 text-center">
        <Monograma className="reluz mx-auto h-28" reforco={4} />
        <p className="assinatura mt-6 text-[clamp(2.7rem,12vw,3.8rem)] leading-[1.05] text-ouro-claro">
          Com amor,
          <br />
          Jéssica &amp; Willian
        </p>
        <Losango className="mx-auto mt-6 w-40 text-ouro-claro" />
        <p className="mt-6 text-[1.0625rem]">24 de abril de 2027, Bento Gonçalves, RS</p>
      </div>
    </footer>
  );
}
