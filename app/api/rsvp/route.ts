import { NextResponse, type NextRequest } from "next/server";
import { aberto, carregarGrupos, grupoPorChave, modoDemo, normalizar, type GuestGroup } from "@/lib/guests";
import { agoraBrasilia, appendRow, sheetsConfigurado, textoSeguro } from "@/lib/sheets";
import { dataPorExtenso, RSVP_DEADLINE } from "@/lib/wedding";

type Body = { groupKey?: unknown; responder?: unknown; attendance?: unknown; dietaryRestriction?: unknown; message?: unknown };

const erro = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Diz se ainda há algum convite que possa responder. A página só pergunta depois do prazo geral. */
export async function GET() {
  const semCache = { headers: { "Cache-Control": "no-store" } };
  if (Date.now() <= RSVP_DEADLINE) return NextResponse.json({ aberto: true }, semCache);
  try {
    return NextResponse.json({ aberto: (await carregarGrupos()).some(aberto) }, semCache);
  } catch (e) {
    console.error("[rsvp]", e);
    return erro("Não foi possível consultar agora.", 502);
  }
}

/**
 * Grava a confirmação na aba "RSVP". Só aceita nomes que existem no grupo do convidado na aba
 * "Convidados".
 *
 * A versão 1 do site grava na mesma aba, então as colunas A a G mantêm o significado que já
 * tinham lá (data, quem respondeu, vai ou não, quantos acompanhantes vão, quais, restrição
 * alimentar, mensagem). O detalhe por pessoa vem depois: H quem vai, I quem não vai, J total.
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Body | null;
  if (!body) return erro("Requisição inválida.", 400);
  if (typeof body.groupKey !== "string" || typeof body.responder !== "string" || !Array.isArray(body.attendance)) {
    return erro("Preencha todos os campos obrigatórios.", 400);
  }
  if (!sheetsConfigurado() && !modoDemo()) return erro("Confirmação indisponível no momento.", 503);

  let grupo: GuestGroup | null;
  try {
    grupo = await grupoPorChave(body.groupKey);
  } catch (e) {
    console.error("[rsvp]", e);
    return erro("Não foi possível salvar agora. Tente de novo em instantes.", 502);
  }
  if (!grupo) return erro("Não encontramos seu convite. Fale conosco.", 404);

  if (!aberto(grupo)) return erro(`O prazo para confirmar este convite terminou em ${dataPorExtenso(grupo.prazo)}.`, 403);

  const membros = new Map(grupo.members.map((m) => [normalizar(m), m]));
  const quemRespondeu = membros.get(normalizar(body.responder));
  if (!quemRespondeu) return erro("Nome não confere com o convite.", 400);

  const respostas = new Map<string, boolean>();
  for (const item of body.attendance as unknown[]) {
    if (!item || typeof item !== "object") continue;
    const { name, attending } = item as { name?: unknown; attending?: unknown };
    if (typeof name !== "string" || typeof attending !== "boolean") continue;
    const oficial = membros.get(normalizar(name));
    if (oficial && !respostas.has(oficial)) respostas.set(oficial, attending);
  }
  if (respostas.size !== membros.size) return erro("Responda para todas as pessoas do convite.", 400);

  const vao = grupo.members.filter((m) => respostas.get(m));
  const naoVao = grupo.members.filter((m) => !respostas.get(m));
  const restricao = typeof body.dietaryRestriction === "string" ? textoSeguro(body.dietaryRestriction) : "";
  if (vao.length && !restricao) return erro("Preencha a restrição alimentar.", 400);
  const acompanhantes = vao.filter((m) => m !== quemRespondeu);
  const linha = [
    agoraBrasilia(),
    quemRespondeu,
    respostas.get(quemRespondeu) ? "Sim" : "Não",
    acompanhantes.length,
    acompanhantes.join(", "),
    vao.length ? restricao : "Não comparecerá",
    typeof body.message === "string" ? textoSeguro(body.message) : "",
    vao.join(", ") || "Ninguém",
    naoVao.join(", ") || "Nenhum",
    vao.length,
  ];

  if (modoDemo()) {
    console.info("[rsvp] modo demonstração, não gravado:", JSON.stringify(linha));
    return NextResponse.json({ ok: true, confirmed: vao.length });
  }
  try {
    await appendRow("RSVP", linha);
    return NextResponse.json({ ok: true, confirmed: vao.length });
  } catch (e) {
    console.error("[rsvp]", e);
    return erro("Não foi possível salvar agora. Tente de novo em instantes.", 502);
  }
}
