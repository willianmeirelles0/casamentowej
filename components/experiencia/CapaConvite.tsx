"use client";

import { useEffect, useRef, useState } from "react";
import { RamoParreira } from "@/components/icons/Parreira";
import { useAudioExperiencia } from "@/components/experiencia/AudioContext";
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
        <div className="absolute inset-x-0 top-[max(3.2rem,10svh)]">
          <p className="relevo font-titulo text-[clamp(2.4rem,min(12.5vw,8svh),5rem)] italic leading-[0.95] tracking-[-0.02em]">
            {NOIVA}
            <br />
            &amp; {NOIVO}
          </p>
        </div>
        <RamoParreira
          className="absolute bottom-[max(1rem,3svh)] left-1/2 w-56 -translate-x-1/2 drop-shadow-[0_1px_0_rgb(255_205_216/0.3)]"
          folha="#5a162c"
          uva="#551329"
        />
        <div className="capa-vinco" />
      </div>
      <svg className="absolute inset-y-0 h-full w-screen" style={lado === "esquerda" ? { left: 0 } : { right: 0 }}>
        <ellipse
          cx="50%"
          cy="53%"
          style={{ rx: "calc(var(--rx) + 9px)", ry: "calc(var(--ry) + 9px)" }}
          fill="none"
          stroke="rgb(255 214 222 / 0.32)"
          strokeWidth="1.5"
        />
        <ellipse
          cx="50%"
          cy="53%"
          style={{ rx: "calc(var(--rx) + 1px)", ry: "calc(var(--ry) + 1px)" }}
          fill="none"
          stroke="rgb(30 0 10 / 0.5)"
          strokeWidth="4"
        />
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
    }, 1500);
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
        className="absolute inset-0 w-full text-papel outline-none"
      >
        <span className="capa-some absolute inset-x-0 bottom-[max(5.3rem,13.5svh)] block text-[0.95rem]">{DATA}</span>
        <span className="capa-some chamada absolute inset-x-0 bottom-[max(3.5rem,9.5svh)] block text-[1.05rem] font-medium">
          Toque para abrir
        </span>
      </button>
    </div>
  );
}
