import { NextResponse, type NextRequest } from "next/server";
import { aberto, buscarConvidados, modoDemo } from "@/lib/guests";
import { sheetsConfigurado } from "@/lib/sheets";

const INDISPONIVEL = "Lista de convidados indisponível no momento.";

/** Busca de convidados para o RSVP. Nunca expõe a lista inteira: só devolve quem bate com pelo
 *  menos 3 letras digitadas, no máximo 6 resultados. */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 80);
  if (q.trim().length < 3) return NextResponse.json({ results: [] });
  if (!sheetsConfigurado() && !modoDemo()) return NextResponse.json({ error: INDISPONIVEL }, { status: 503 });
  try {
    const encontrados = await buscarConvidados(q);
    return NextResponse.json(
      { results: encontrados.map((m) => ({ matched: m.matched, key: m.group.key, members: m.group.members, prazo: m.group.prazo, aberto: aberto(m.group) })) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("[guests]", e);
    return NextResponse.json({ error: INDISPONIVEL }, { status: 502 });
  }
}
