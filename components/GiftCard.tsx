"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import Monograma from "@/components/icons/Monograma";
import type { Gift } from "@/lib/gifts";

type GiftCardProps = {
  gift: Gift;
  /** Ocupa as duas colunas no computador: a foto vai para o lado do texto. */
  largo: boolean;
  given: boolean;
  onMarkGiven: (giftId: string) => void;
};

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export default function GiftCard({ gift, largo, given, onMarkGiven }: GiftCardProps) {
  const folha = useRef<HTMLDialogElement>(null);
  const [brCode, setBrCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [marking, setMarking] = useState(false);
  const [nome, setNome] = useState("");

  const valor = gift.price === null ? "Você escolhe o valor" : currency.format(gift.price);

  async function handleOpen() {
    folha.current?.showModal();
    if (brCode || loading) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/pix?giftId=${gift.id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro ao gerar o código Pix.");
      setBrCode(data.brCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar o código Pix.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!brCode) return;
    try {
      await navigator.clipboard.writeText(brCode);
      setError(null);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Não foi possível copiar automaticamente. Selecione o código manualmente.");
    }
  }

  async function handleMarkGiven() {
    setMarking(true);
    try {
      await fetch("/api/gift-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ giftId: gift.id, guestName: nome }),
      });
    } catch {
      // A marcação local vale mesmo se o registro na planilha falhar.
    } finally {
      onMarkGiven(gift.id);
      setMarking(false);
      folha.current?.close();
    }
  }

  return (
    <article className={`flex h-full flex-col overflow-hidden rounded-3xl ${gift.featured ? "border border-ouro-claro/70 bg-cafe text-papel" : "bg-papel text-tinta"} ${gift.image && largo ? "md:flex-row" : ""} ${given ? "opacity-70" : ""}`}>
      {gift.image && (
        <div className={`relative aspect-[1200/653] ${largo ? "md:my-auto md:ml-5 md:w-[57%] md:shrink-0" : ""}`}>
          <Image src={gift.image} alt="" fill sizes={largo ? "(max-width: 768px) 92vw, 580px" : "(max-width: 768px) 92vw, 480px"} className="object-cover" />
        </div>
      )}
      <div className={`flex flex-1 flex-col px-6 pb-6 pt-5 ${gift.featured ? "items-center py-9 text-center md:justify-center" : ""}`}>
        {gift.featured && <Monograma className="mb-6 hidden h-24 text-ouro-claro md:block" reforco={5} />}
        <h3 className={`font-titulo leading-[1.18] ${gift.featured ? "text-[2rem]" : "text-[1.4rem] text-cafe"}`}>{gift.name}</h3>
        <div className={`mt-3 flex flex-col gap-3 text-pretty text-base leading-relaxed ${gift.featured ? "max-w-md text-papel" : "text-tinta"}`}>
          {gift.description.map((paragrafo) => (
            <p key={paragrafo}>{paragrafo}</p>
          ))}
        </div>
        <div className={`flex w-full items-center justify-between gap-4 pt-5 ${gift.featured ? "max-w-xs flex-col" : "mt-auto"}`}>
          <p className="font-titulo whitespace-nowrap text-[1.4rem] [font-variant-numeric:lining-nums]">{valor}</p>
          {given ? (
            <p className={`text-right text-base ${gift.featured ? "" : "text-ouro-escuro"}`}>Presenteado com carinho ✓</p>
          ) : (
            <button
              type="button"
              onClick={handleOpen}
              className={`min-h-12 rounded-full px-6 text-base font-semibold transition-colors ${
                gift.featured ? "w-full bg-ouro-claro text-cafe-fundo hover:bg-papel" : "bg-cafe text-papel hover:bg-cafe-fundo"
              }`}
            >
              Presentear
            </button>
          )}
        </div>
      </div>

      <dialog
        ref={folha}
        aria-label={`Pix para ${gift.name}`}
        className="folha-pix"
        onClick={(e) => e.target === folha.current && folha.current.close()}
      >
        <div className="flex flex-col items-center gap-4 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-center">
          <div className="flex w-full items-start justify-between gap-4 text-left">
            <div>
              <p className="font-titulo text-[1.6rem] leading-[1.1] text-cafe">{gift.name}</p>
              <p className="mt-1 font-titulo text-xl [font-variant-numeric:lining-nums]">{valor}</p>
            </div>
            <button type="button" onClick={() => folha.current?.close()} aria-label="Fechar" className="-mr-2 -mt-1 grid h-11 w-11 shrink-0 place-items-center text-3xl leading-none">
              ×
            </button>
          </div>
          {loading && <p className="py-10 text-base">Gerando QR code Pix...</p>}
          {error && <p className="text-base text-red-800">{error}</p>}
          {brCode && (
            <>
              <button type="button" onClick={handleCopy} className="min-h-[3.25rem] w-full rounded-full bg-cafe px-5 text-base font-medium text-papel">
                {copied ? "Código copiado!" : "Copiar código Pix (copia e cola)"}
              </button>
              {error && <textarea readOnly value={brCode} rows={3} onFocus={(e) => e.target.select()} aria-label="Código Pix" className="w-full rounded-xl border border-cafe/30 bg-white p-3 text-sm" />}
              <div className="rounded-2xl bg-white p-3">
                <QRCodeSVG value={brCode} size={176} level="M" />
              </div>
              <div className="w-full text-left">
                <label htmlFor={`nome-${gift.id}`} className="block text-base font-semibold">
                  Seu nome <span className="font-normal">(opcional)</span>
                </label>
                <input
                  id={`nome-${gift.id}`}
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  maxLength={120}
                  autoComplete="name"
                  autoCapitalize="words"
                  placeholder="Para sabermos a quem agradecer"
                  className="mt-2 min-h-[3.25rem] w-full rounded-xl border border-ouro/70 bg-white px-3.5 text-[1.0625rem] outline-none placeholder:text-[0.95rem] placeholder:text-tinta/70 focus:border-cafe focus:ring-1 focus:ring-cafe"
                />
              </div>
              <button type="button" onClick={handleMarkGiven} disabled={marking} className="min-h-12 w-full rounded-full border border-ouro-escuro px-5 text-base font-medium text-ouro-escuro disabled:opacity-60">
                {marking ? "Registrando..." : "Já presenteei"}
              </button>
            </>
          )}
        </div>
      </dialog>
    </article>
  );
}
