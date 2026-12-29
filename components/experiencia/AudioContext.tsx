"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { limitar } from "@/lib/movimento";

type ContextoAudio = {
  tocando: boolean;
  audioOk: boolean;
  convitePronto: boolean;
  iniciarMusica: () => void;
  alternarMusica: () => void;
  pausarAutomaticamente: (motivo: string) => void;
  retomarAutomaticamente: (motivo: string) => void;
  marcarConvitePronto: () => void;
};

const Ctx = createContext<ContextoAudio | null>(null);

export function useAudioExperiencia() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAudioExperiencia precisa estar dentro de <ExperienciaProvider>");
  return ctx;
}

// O iPhone ignora audio.volume e toca o arquivo como ele é. Por isso o volume de fundo já está no
// próprio arquivo, e aqui fica em 1 para soar igual em todos os aparelhos.
const VOLUME = 1;
const EVENTOS = ["touchend", "click", "keydown"] as const;
// vale só para esta aba: quem pausou não é incomodado ao recarregar, mas cada nova visita começa com música
const CHAVE_PAUSA = "cwj_v2_musica_pausada";

let fadeAtual = 0;

function aplicarFade(audio: HTMLAudioElement, para: number, ms: number, aoFinal?: () => void) {
  const id = ++fadeAtual; // um fade novo cancela o anterior: pausar e tocar logo em seguida não pode terminar mudo
  const de = audio.volume;
  const inicio = performance.now();
  const passo = (agora: number) => {
    if (id !== fadeAtual) return;
    const k = limitar((agora - inicio) / ms);
    audio.volume = Math.max(0, Math.min(1, de + (para - de) * k));
    if (k < 1) requestAnimationFrame(passo);
    else aoFinal?.();
  };
  requestAnimationFrame(passo);
}

export function ExperienciaProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [tocando, setTocando] = useState(false);
  const [audioOk, setAudioOk] = useState(true);
  const [convitePronto, setConvitePronto] = useState(false);
  const pausadoManualmente = useRef(false);
  const motivosPausa = useRef<Set<string>>(new Set());
  const tocandoAntesDaPausa = useRef(false);
  const tocandoRef = useRef(false);

  useEffect(() => {
    tocandoRef.current = tocando;
  }, [tocando]);

  useEffect(() => {
    try {
      pausadoManualmente.current = sessionStorage.getItem(CHAVE_PAUSA) === "1";
    } catch {}
  }, []);

  const tocar = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.volume = 0;
      const promessa = audio.play();
      setTocando(true);
      aplicarFade(audio, VOLUME, 2000);
      promessa?.catch((e: DOMException) => {
        // bloqueio do navegador ou pausa durante o carregamento não são defeito do arquivo
        if (e.name === "AbortError") return;
        setTocando(false);
        if (e.name === "NotSupportedError") setAudioOk(false);
      });
    } catch {
      setAudioOk(false);
    }
  }, []);

  const pausar = useCallback((rapido = false) => {
    const audio = audioRef.current;
    if (!audio) return;
    setTocando(false);
    if (rapido) audio.pause();
    else aplicarFade(audio, 0, 900, () => audio.pause());
  }, []);

  const iniciarMusica = useCallback(() => {
    pausadoManualmente.current = false;
    try {
      sessionStorage.removeItem(CHAVE_PAUSA);
    } catch {}
    tocar();
  }, [tocar]);

  // Quando a capa não aparece (página recarregada ou link direto para uma seção), o navegador proíbe
  // som até a pessoa tocar na tela. Então a música começa no primeiro toque, em qualquer lugar.
  useEffect(() => {
    let rolou = false;
    const aoMover = () => (rolou = true);
    const aoComecar = () => (rolou = false);
    const parar = () => {
      document.removeEventListener("touchstart", aoComecar);
      document.removeEventListener("touchmove", aoMover);
      EVENTOS.forEach((ev) => document.removeEventListener(ev, aoTocar));
    };
    const aoTocar = (e: Event) => {
      if (tocandoRef.current) return parar();
      if (rolou || pausadoManualmente.current || motivosPausa.current.size > 0) return;
      if (document.documentElement.dataset.capa === "mostrar") return; // a capa cuida disso
      if (e.target instanceof Element && e.target.closest("[data-musica]")) return; // o próprio botão liga
      tocar();
    };
    document.addEventListener("touchstart", aoComecar, { passive: true });
    document.addEventListener("touchmove", aoMover, { passive: true });
    EVENTOS.forEach((ev) => document.addEventListener(ev, aoTocar));
    return parar;
  }, [tocar]);

  const alternarMusica = useCallback(() => {
    if (tocando) {
      pausadoManualmente.current = true;
      try {
        sessionStorage.setItem(CHAVE_PAUSA, "1");
      } catch {}
      pausar();
    } else {
      pausadoManualmente.current = false;
      try {
        sessionStorage.setItem(CHAVE_PAUSA, "0");
      } catch {}
      tocar();
    }
  }, [tocando, tocar, pausar]);

  // Lê tocandoRef (não o estado tocando) de propósito: assim a função mantém a mesma
  // identidade entre renders e não derruba efeitos que dependem dela (como o player do
  // YouTube, que destruiria e recriaria o iframe toda vez que a música começasse/parasse).
  const pausarAutomaticamente = useCallback(
    (motivo: string) => {
      const jaHaviaMotivo = motivosPausa.current.size > 0;
      motivosPausa.current.add(motivo);
      if (!jaHaviaMotivo && tocandoRef.current) {
        tocandoAntesDaPausa.current = true;
        pausar(true);
      }
    },
    [pausar],
  );

  const retomarAutomaticamente = useCallback(
    (motivo: string) => {
      motivosPausa.current.delete(motivo);
      if (motivosPausa.current.size === 0 && tocandoAntesDaPausa.current && !pausadoManualmente.current) {
        tocandoAntesDaPausa.current = false;
        tocar();
      }
    },
    [tocar],
  );

  // pausa a trilha quando a aba fica oculta e retoma ao voltar, se estava tocando
  useEffect(() => {
    const aoMudarVisibilidade = () => {
      if (document.hidden) pausarAutomaticamente("aba-oculta");
      else retomarAutomaticamente("aba-oculta");
    };
    document.addEventListener("visibilitychange", aoMudarVisibilidade);
    return () => document.removeEventListener("visibilitychange", aoMudarVisibilidade);
  }, [pausarAutomaticamente, retomarAutomaticamente]);

  const marcarConvitePronto = useCallback(() => setConvitePronto(true), []);

  const valor = useMemo<ContextoAudio>(
    () => ({
      tocando,
      audioOk,
      convitePronto,
      iniciarMusica,
      alternarMusica,
      pausarAutomaticamente,
      retomarAutomaticamente,
      marcarConvitePronto,
    }),
    [
      tocando,
      audioOk,
      convitePronto,
      iniciarMusica,
      alternarMusica,
      pausarAutomaticamente,
      retomarAutomaticamente,
      marcarConvitePronto,
    ],
  );

  return (
    <Ctx.Provider value={valor}>
      <audio
        ref={audioRef}
        src="/audio/terra-seca.mp3"
        preload="none"
        loop
        onError={() => {
          setAudioOk(false);
          setTocando(false);
        }}
      />
      {children}
    </Ctx.Provider>
  );
}
