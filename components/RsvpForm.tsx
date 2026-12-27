"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import VaralDeLuzes from "@/components/VaralDeLuzes";
import type { Guest } from "@/app/api/guests/route";

type Status = "idle" | "submitting" | "success" | "error";

export default function RsvpForm() {
  const [attending, setAttending] = useState<"sim" | "nao">("sim");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const [guests, setGuests] = useState<Guest[]>([]);
  const [fullNameInput, setFullNameInput] = useState("");
  const [matchedGuest, setMatchedGuest] = useState<Guest | null>(null);
  const [selectedCompanions, setSelectedCompanions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [restricao, setRestricao] = useState("");
  const [respondeu, setRespondeu] = useState(false);
  const secao = useRef<HTMLElement>(null);

  // o formulário é bem mais alto que o agradecimento: sem isto a tela pararia no rodapé
  useEffect(() => {
    if (status === "success") secao.current?.scrollIntoView({ block: "start" });
  }, [status]);

  useEffect(() => {
    fetch("/api/guests")
      .then((res) => (res.ok ? res.json() : { guests: [] }))
      .then((data) => setGuests(data.guests ?? []))
      .catch(() => setGuests([]));
  }, []);

  const suggestions =
    fullNameInput.trim().length > 0 && !matchedGuest
      ? guests
          .filter((g) => g.name.toLowerCase().includes(fullNameInput.trim().toLowerCase()))
          .slice(0, 6)
      : [];

  function handleNameChange(value: string) {
    setFullNameInput(value);
    setShowSuggestions(true);
    if (matchedGuest && value !== matchedGuest.name) {
      setMatchedGuest(null);
      setSelectedCompanions([]);
    }
  }

  function handleSelectGuest(guest: Guest) {
    setFullNameInput(guest.name);
    setMatchedGuest(guest);
    setSelectedCompanions([]);
    setShowSuggestions(false);
  }

  function toggleCompanion(companion: string) {
    setSelectedCompanions((prev) =>
      prev.includes(companion) ? prev.filter((c) => c !== companion) : [...prev, companion]
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      fullName: fullNameInput.trim(),
      attending,
      guestCount: attending === "sim" ? selectedCompanions.length : 0,
      guestNames: attending === "sim" ? selectedCompanions.join(", ") : "",
      dietaryRestriction:
        attending === "sim" ? String(formData.get("dietaryRestriction") ?? "") : "",
      message: String(formData.get("message") ?? ""),
    };

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro ao enviar confirmação.");

      setStatus("success");
      form.reset();
      setAttending("sim");
      setFullNameInput("");
      setMatchedGuest(null);
      setSelectedCompanions([]);
      setRestricao("");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Erro ao enviar confirmação.");
    }
  }

  // cada passo respondido acende mais um trecho do varal
  const passos = [fullNameInput.trim().length > 2, respondeu, attending === "nao" ? respondeu : restricao.trim().length > 0];
  const acesas = status === "success" ? 1 : 0.16 + (passos.filter(Boolean).length / passos.length) * 0.84;

  return (
    <section ref={secao} id="confirmar-presenca" className="scroll-mt-14 bg-noite px-4 pb-24 pt-14 text-papel">
      <div className="mx-auto max-w-xl overflow-hidden rounded-[2rem] border border-luz/35 bg-[#1b2654]">
        <VaralDeLuzes acesas={acesas} />
        {status === "success" ? (
          <div role="status" className="px-6 pb-16 pt-6 text-center">
            <p className="titulo text-luz">Obrigado!</p>
            <p className="mx-auto mt-5 max-w-sm text-lg leading-relaxed">
              Recebemos sua confirmação! Mal podemos esperar para celebrar com você.
            </p>
          </div>
        ) : (
          <div className="px-6 pb-8 pt-4 sm:px-10">
            <h2 className="font-titulo text-[clamp(2.5rem,11.5vw,3.8rem)] font-medium italic leading-[0.94] tracking-[-0.025em] text-luz">
              Confirmação de presença
            </h2>
            <p className="mt-5 text-[1.0625rem] leading-relaxed">
              Contamos com você para celebrar esse dia. Por favor, confirme até a data combinada.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-8">
              <div className="relative">
                <label htmlFor="fullName" className="text-base font-medium">
                  Nome completo*
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  autoComplete="off"
                  autoCapitalize="words"
                  value={fullNameInput}
                  onChange={(e) => handleNameChange(e.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  className="campo"
                />
                {showSuggestions && suggestions.length > 0 && (
                  <ul className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-2xl bg-papel text-tinta shadow-xl">
                    {suggestions.map((guest) => (
                      <li key={guest.name}>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleSelectGuest(guest)}
                          className="min-h-12 w-full px-4 text-left text-base hover:bg-dourado"
                        >
                          {guest.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <fieldset>
                <legend className="text-base font-medium">Vai comparecer?*</legend>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {(["sim", "nao"] as const).map((option) => (
                    <label
                      key={option}
                      onClick={() => setRespondeu(true)}
                      className={`grid min-h-14 cursor-pointer place-items-center rounded-2xl border px-3 text-center text-base transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-luz ${
                        attending === option ? "border-luz bg-luz font-medium text-noite" : "border-papel/45"
                      }`}
                    >
                      <input
                        type="radio"
                        name="attending"
                        value={option}
                        checked={attending === option}
                        onChange={() => setAttending(option)}
                        className="sr-only"
                      />
                      {option === "sim" ? "Sim, estarei lá" : "Não poderei ir"}
                    </label>
                  ))}
                </div>
              </fieldset>

              {attending === "sim" && (
                <>
                  <fieldset>
                    <legend className="text-base font-medium">Acompanhantes</legend>
                    {matchedGuest && matchedGuest.companions.length > 0 ? (
                      <div className="mt-3 flex flex-col gap-2">
                        {matchedGuest.companions.map((companion) => (
                          <label key={companion} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border border-papel/45 px-4 text-base">
                            <input
                              type="checkbox"
                              checked={selectedCompanions.includes(companion)}
                              onChange={() => toggleCompanion(companion)}
                              className="h-5 w-5 accent-luz"
                            />
                            {companion}
                          </label>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-base leading-relaxed text-papel/80">
                        {matchedGuest
                          ? "Nenhum acompanhante cadastrado para esse nome."
                          : "Selecione seu nome acima para ver os acompanhantes disponíveis."}
                      </p>
                    )}
                  </fieldset>

                  <div>
                    <label htmlFor="dietaryRestriction" className="text-base font-medium">
                      Restrição alimentar*
                    </label>
                    <input
                      id="dietaryRestriction"
                      name="dietaryRestriction"
                      type="text"
                      required
                      value={restricao}
                      onChange={(e) => setRestricao(e.target.value)}
                      placeholder="Se não houver, digite &quot;Nenhuma&quot;"
                      className="campo"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="message" className="text-base font-medium">
                  Mensagem para os noivos (opcional)
                </label>
                <textarea id="message" name="message" rows={3} className="campo resize-none" />
              </div>

              {status === "error" && (
                <p role="alert" className="text-base text-[#ffb4a8]">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="min-h-14 rounded-full bg-luz px-6 text-lg font-semibold text-noite transition-colors hover:bg-dourado disabled:opacity-60"
              >
                {status === "submitting" ? "Enviando..." : "Confirmar presença"}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
