"use client";

import { useEffect, useRef, useState } from "react";
import { useAudioExperiencia } from "@/components/experiencia/AudioContext";
import Monograma from "@/components/icons/Monograma";
import { CHAVE_CONVITE } from "@/lib/capa";
import { COUPLE, WEDDING_DATE_ISO } from "@/lib/wedding";

const DATA = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
}).format(new Date(WEDDING_DATE_ISO));

const NOIVA = COUPLE.bride.split(" ")[0];
const NOIVO = COUPLE.groom.split(" ")[0];

/** Metade da capa: cada folha desenha a capa inteira e mostra só o seu lado. */
function Folha({ lado }: { lado: "esquerda" | "direita" }) {
  return (
    <div className={`capa-folha ${lado}`}>
      <div className="capa-papel papel-grao h-full text-center">
        <div className="capa-vinco" />
        <Monograma folha className="relevo absolute left-1/2 top-[6.5svh] h-[min(18.5svh,11rem)] -translate-x-1/2" reforco={5} />
        <div className="absolute inset-x-0 top-[calc(var(--cy)+var(--ry)+3.4svh)] text-ouro-escuro">
          <p className="font-titulo text-[clamp(1.05rem,min(5.2vw,2.8svh),1.6rem)] uppercase leading-none tracking-[0.2em]">
            {NOIVA} <span className="italic">&amp;</span> {NOIVO}
          </p>
          <p className="mt-[1.5svh] flex items-center justify-center gap-4 font-titulo text-[clamp(1rem,min(4.6vw,2.4svh),1.35rem)] leading-none tracking-[0.16em] before:h-px before:w-12 before:bg-ouro after:h-px after:w-12 after:bg-ouro">
            24.04.27
          </p>
        </div>
      </div>
      <svg className="absolute inset-y-0 h-full w-screen" style={lado === "esquerda" ? { left: 0 } : { right: 0 }}>
        <g fill="none" stroke="#a98545">
          <ellipse cx="50%" style={{ cy: "var(--cy)", rx: "calc(var(--rx) + 10px)", ry: "calc(var(--ry) + 10px)" }} strokeOpacity=".55" strokeWidth="1" />
          <ellipse cx="50%" style={{ cy: "var(--cy)", rx: "calc(var(--rx) + 1px)", ry: "calc(var(--ry) + 1px)" }} strokeWidth="2.5" />
        </g>
      </svg>
    </div>
  );
}

export default function CapaConvite() {
  const { iniciarMusica, marcarConvitePronto } = useAudioExperiencia();
  const [aberta, setAberta] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (document.documentElement.dataset.capa === "mostrar") botao.current?.focus({ preventScroll: true });
    else marcarConvitePronto();
  }, [marcarConvitePronto]);

  const abrir = () => {
    if (aberta) return;
    setAberta(true);
    document.documentElement.dataset.capa = "abrindo";
    iniciarMusica(); // precisa acontecer dentro do toque, senão o navegador bloqueia o som
    marcarConvitePronto();
    try {
      sessionStorage.setItem(CHAVE_CONVITE, "1");
    } catch {}
    setTimeout(() => {
      document.documentElement.dataset.capa = "aberta";
      document.getElementById("topo")?.focus({ preventScroll: true });
    }, 1600);
  };

  return (
    <div className={`capa ${aberta ? "aberta" : ""}`} role="dialog" aria-label={`Convite de casamento de ${NOIVA} e ${NOIVO}`}>
      <div aria-hidden="true">
        <Folha lado="esquerda" />
        <Folha lado="direita" />
      </div>
      <button
        ref={botao}
        type="button"
        onClick={abrir}
        aria-label={`${NOIVA} e ${NOIVO}, ${DATA}. Toque para abrir o convite`}
        className="absolute inset-0 w-full text-cafe outline-none"
      >
        <span className="capa-some absolute inset-x-0 bottom-[max(0.9rem,4.4svh)] flex justify-center">
          <span className="chamada rounded-full bg-cafe px-7 py-[max(0.4rem,1.3svh)] text-base font-semibold text-papel">Toque para abrir</span>
        </span>
      </button>
    </div>
  );
}
