"use client";

import { useAudioExperiencia } from "@/components/experiencia/AudioContext";

/** Botão da trilha. Fica na barra do topo para nunca cobrir preços nem textos. */
export default function PlayerMusica() {
  const { tocando, audioOk, convitePronto, alternarMusica } = useAudioExperiencia();

  if (!convitePronto || !audioOk) return null;

  return (
    <button
      type="button"
      onClick={alternarMusica}
      aria-label={tocando ? "Pausar música" : "Tocar música"}
      aria-pressed={tocando}
      data-musica
      className="grid h-11 w-11 place-items-center"
    >
      <svg
        viewBox="0 0 24 24"
        className={`h-6 w-6 ${tocando ? "nota-balanca" : ""}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 18V5l10-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="16" cy="16" r="3" />
        {!tocando && <path d="M3 3l18 18" />}
      </svg>
    </button>
  );
}
