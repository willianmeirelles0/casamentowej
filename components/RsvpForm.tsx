"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import { dataPorExtenso, RSVP_DEADLINE, WEDDING_DAY_LABEL } from "@/lib/wedding";

type Convite = { key: string; members: string[]; prazo: number; aberto: boolean };
type Resultado = Convite & { matched: string };
type Grupo = Convite & { responder: string };

const ROTULO = "block text-[0.9rem] font-semibold uppercase tracking-[0.16em] text-tinta";
const LINK = "min-h-11 text-[0.95rem] font-medium text-ouro-escuro underline underline-offset-4 hover:text-cafe";
const CAMPO = "mt-2 w-full scroll-mt-32 rounded-xl border border-ouro/70 bg-white px-3.5 text-[1.0625rem] text-tinta outline-none placeholder:text-[0.92rem] placeholder:text-tinta/70 focus:border-cafe focus:ring-1 focus:ring-cafe";
const OPCOES = [
  { valor: true, rotulo: "Vou" },
  { valor: false, rotulo: "Não vou" },
];

/** Confirmação presa à lista de convidados: a pessoa acha o próprio nome e responde pelo grupo todo. */
export default function RsvpForm() {
  const id = useId();
  const listaId = `${id}-sugestoes`;
  const [busca, setBusca] = useState("");
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [buscou, setBuscou] = useState(false);
  const [erroBusca, setErroBusca] = useState<string | null>(null);
  const [ativo, setAtivo] = useState(-1);
  const [grupo, setGrupo] = useState<Grupo | null>(null);
  const [respostas, setRespostas] = useState<Record<string, boolean | undefined>>({});
  const [restricao, setRestricao] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmados, setConfirmados] = useState<number | null>(null);
  const campoNome = useRef<HTMLInputElement>(null);
  const campoRestricao = useRef<HTMLInputElement>(null);
  const agradecimento = useRef<HTMLDivElement>(null);

  // espera a pessoa parar de digitar e cancela a busca anterior
  useEffect(() => {
    if (grupo || busca.trim().length < 3) return;
    const controle = new AbortController();
    const espera = setTimeout(async () => {
      setBuscando(true);
      try {
        const res = await fetch(`/api/guests?q=${encodeURIComponent(busca.trim())}`, { signal: controle.signal });
        const dados = await res.json();
        if (!res.ok) throw new Error(dados.error);
        setResultados(dados.results ?? []);
        setErroBusca(null);
      } catch (e) {
        if (controle.signal.aborted) return;
        setResultados([]);
        setErroBusca((e instanceof Error && e.message) || "Lista de convidados indisponível no momento.");
      }
      setBuscando(false);
      setBuscou(true);
      setAtivo(-1);
    }, 280);
    return () => {
      clearTimeout(espera);
      controle.abort();
    };
  }, [busca, grupo]);

  // o formulário é bem mais alto que o agradecimento: sem isto a tela pararia no rodapé
  useEffect(() => {
    if (confirmados !== null) agradecimento.current?.scrollIntoView({ block: "center" });
  }, [confirmados]);

  const alguemVai = !!grupo && grupo.members.some((m) => respostas[m]);
  const mostrarLista = !grupo && resultados.length > 0;
  const naoAchou = !grupo && buscou && !buscando && !erroBusca && !resultados.length && busca.trim().length >= 3;

  function aoDigitar(v: string) {
    setBusca(v);
    setBuscou(false);
    setBuscando(false);
    if (v.trim().length < 3) {
      setResultados([]);
      setErroBusca(null);
    }
  }

  function escolher(r: Resultado) {
    setGrupo({ ...r, responder: r.matched });
    setRespostas({});
    setResultados([]);
    setBusca(r.matched);
    setErro(null);
  }

  function trocarNome() {
    setGrupo(null);
    setBusca("");
    setBuscou(false);
    setRespostas({});
    setRestricao("");
    setErro(null);
    requestAnimationFrame(() => campoNome.current?.focus());
  }

  function aoTeclar(e: KeyboardEvent) {
    if (!mostrarLista) return;
    if (e.key === "ArrowDown") setAtivo((a) => Math.min(resultados.length - 1, a + 1));
    else if (e.key === "ArrowUp") setAtivo((a) => Math.max(0, a - 1));
    else if (e.key === "Enter" && ativo >= 0) escolher(resultados[ativo]);
    else if (e.key === "Escape") setResultados([]);
    else return;
    e.preventDefault();
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!grupo?.aberto || enviando) return;
    const faltando = grupo.members.filter((m) => respostas[m] === undefined);
    if (faltando.length) {
      setErro(`Falta responder para: ${faltando.join(", ")}.`);
      return;
    }
    if (alguemVai && !restricao.trim()) {
      setErro("Preencha a restrição alimentar.");
      campoRestricao.current?.focus();
      return;
    }
    setEnviando(true);
    setErro(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groupKey: grupo.key,
          responder: grupo.responder,
          attendance: grupo.members.map((m) => ({ name: m, attending: respostas[m] })),
          dietaryRestriction: alguemVai ? restricao : "",
          message: mensagem,
        }),
      });
      const dados = await res.json();
      if (!res.ok) throw new Error(dados.error);
      setConfirmados(dados.confirmed ?? 0);
    } catch (e) {
      setErro((e instanceof Error && e.message) || "Não foi possível enviar.");
    }
    setEnviando(false);
  }

  if (confirmados !== null) {
    return (
      <div ref={agradecimento} className="relative py-6 text-center" role="status">
        {confirmados > 0 &&
          Array.from({ length: 16 }, (_, i) => (
            <svg
              key={i}
              viewBox="-10 -10 20 20"
              className="brilho h-5 w-5"
              style={{ "--x": `${Math.cos(i * 0.785 + 0.3) * (90 + (i % 3) * 34)}px`, "--y": `${Math.sin(i * 0.785 + 0.3) * (70 + (i % 4) * 22)}px`, animationDelay: `${(i % 4) * 70}ms` } as CSSProperties}
              aria-hidden="true"
            >
              <path d="M0-10Q1.3-1.3 10 0 1.3 1.3 0 10-1.3 1.3-10 0-1.3-1.3 0-10Z" fill="#c9a55c" />
            </svg>
          ))}
        <p className="assinatura text-[4.2rem] leading-none text-ouro-escuro">Obrigado!</p>
        <p className="mx-auto mt-5 max-w-sm text-[1.0625rem] leading-relaxed">
          {confirmados > 0
            ? `Presença confirmada! Mal podemos esperar para celebrar com você no ${WEDDING_DAY_LABEL}.`
            : "Que pena que não vai dar! Obrigado por nos avisar, você estará no nosso coração."}
        </p>
        {confirmados > 0 && (
          <p className="mx-auto mt-5 max-w-sm text-base leading-relaxed">
            Já pensando no look?{" "}
            <a href="#cores" className="font-medium text-ouro-escuro underline underline-offset-4 hover:text-cafe">
              Veja as cores reservadas
            </a>
            .
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-6 text-left">
      <div className="relative">
        <label htmlFor={`${id}-nome`} className={ROTULO}>
          Seu nome completo
        </label>
        <div className="relative">
          <input
            ref={campoNome}
            id={`${id}-nome`}
            type="text"
            role="combobox"
            aria-expanded={mostrarLista}
            aria-controls={listaId}
            aria-autocomplete="list"
            aria-activedescendant={mostrarLista && ativo >= 0 ? `${listaId}-${ativo}` : undefined}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            readOnly={!!grupo}
            value={busca}
            onChange={(e) => aoDigitar(e.target.value)}
            onKeyDown={aoTeclar}
            placeholder="Digite seu nome como está no convite"
            className={`${CAMPO} min-h-[3.25rem] text-ellipsis read-only:bg-champanhe/50`}
          />
          {mostrarLista && (
            <ul id={listaId} role="listbox" aria-label="Convidados encontrados" className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-xl border border-ouro bg-papel shadow-[0_22px_44px_-14px_rgb(58_42_28/0.55)]">
              {resultados.map((r, i) => (
                <li
                  key={`${r.key}-${r.matched}`}
                  id={`${listaId}-${i}`}
                  role="option"
                  aria-selected={i === ativo}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => escolher(r)}
                  className={`cursor-pointer px-4 py-3 ${i === ativo ? "bg-champanhe" : "hover:bg-champanhe/60"}`}
                >
                  <span className="block text-[1.0625rem] font-medium">{r.matched}</span>
                  {r.members.length > 1 && <span className="block text-sm">com {r.members.filter((m) => m !== r.matched).join(", ")}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
        {grupo && (
          <button type="button" onClick={trocarNome} className={LINK}>
            Não é você? Trocar nome
          </button>
        )}

        <div aria-live="polite" className="text-[0.95rem] leading-relaxed">
          {buscando && <p className="mt-2">Procurando…</p>}
          {erroBusca && <p className="mt-2 font-medium text-red-800">{erroBusca}</p>}
          {naoAchou && (
            <p className="mt-2">
              Não encontramos esse nome. Confira a grafia ou fale conosco.
            </p>
          )}
        </div>
      </div>

      {grupo && !grupo.aberto && (
        <p role="status" className="rounded-xl border border-ouro/50 bg-white px-4 py-4 text-[1.0625rem] leading-relaxed">
          O prazo para confirmar este convite terminou em <strong className="font-semibold">{dataPorExtenso(grupo.prazo)}</strong>.
        </p>
      )}

      {grupo?.aberto && (
        <>
          {grupo.prazo > RSVP_DEADLINE && (
            <p className="text-[1.0625rem] leading-relaxed">
              Este convite pode ser confirmado até <strong className="font-semibold">{dataPorExtenso(grupo.prazo)}</strong>.
            </p>
          )}
          <fieldset className="flex flex-col gap-3">
            <legend className={`${ROTULO} mb-3`}>{grupo.members.length > 1 ? "Quem vai comparecer?" : "Você vai comparecer?"}</legend>
            {grupo.members.map((m) => (
              <div key={m} className="flex flex-col gap-2.5 rounded-xl border border-ouro/50 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[1.0625rem] font-medium">{m}</span>
                <div className="flex gap-2" role="radiogroup" aria-label={`Presença de ${m}`}>
                  {OPCOES.map(({ valor, rotulo }) => (
                    <label
                      key={rotulo}
                      className={`flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full border px-5 text-base font-medium transition-colors duration-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cafe sm:flex-none ${
                        respostas[m] === valor ? "border-cafe bg-cafe text-papel" : "border-ouro/70 hover:border-cafe"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`${id}-${m}`}
                        className="sr-only"
                        checked={respostas[m] === valor}
                        onChange={() => {
                          setRespostas((r) => ({ ...r, [m]: valor }));
                          setErro(null);
                        }}
                      />
                      {rotulo}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            {grupo.members.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setRespostas(Object.fromEntries(grupo.members.map((m) => [m, true])));
                  setErro(null);
                }}
                className={`${LINK} self-start`}
              >
                Marcar todos como “vou”
              </button>
            )}
          </fieldset>

          {alguemVai && (
            <div>
              <label htmlFor={`${id}-restricao`} className={ROTULO}>
                Restrição alimentar*
              </label>
              <input
                ref={campoRestricao}
                id={`${id}-restricao`}
                type="text"
                required
                maxLength={500}
                value={restricao}
                onChange={(e) => {
                  setRestricao(e.target.value);
                  setErro(null);
                }}
                aria-describedby={grupo.members.length > 1 ? `${id}-restricao-dica` : undefined}
                placeholder="Se não houver, digite &quot;Nenhuma&quot;"
                className={`${CAMPO} min-h-[3.25rem]`}
              />
              {grupo.members.length > 1 && (
                <p id={`${id}-restricao-dica`} className="mt-2 text-[0.95rem] leading-relaxed">
                  Se houver, escreva também o nome da pessoa.
                </p>
              )}
            </div>
          )}

          <div>
            <label htmlFor={`${id}-msg`} className={ROTULO}>
              Mensagem para os noivos <span className="font-normal normal-case tracking-normal">(opcional)</span>
            </label>
            <textarea id={`${id}-msg`} rows={4} maxLength={1000} value={mensagem} onChange={(e) => setMensagem(e.target.value)} className={`${CAMPO} py-3`} />
          </div>
        </>
      )}

      {erro && (
        <p role="alert" className="text-[0.95rem] font-medium text-red-800">
          {erro}
        </p>
      )}

      {grupo?.aberto && (
        <button type="submit" disabled={enviando} className="min-h-14 rounded-full bg-cafe px-6 text-[0.95rem] font-semibold uppercase tracking-[0.18em] text-papel transition-colors hover:bg-cafe-fundo disabled:opacity-60">
          {enviando ? "Enviando…" : "Confirmar resposta"}
        </button>
      )}
    </form>
  );
}
