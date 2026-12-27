import { NextRequest, NextResponse } from "next/server";
import { GIFTS } from "@/lib/gifts";
import { agoraBrasilia, appendRow, textoSeguro } from "@/lib/sheets";

// "R$ 1.500,00": a planilha em português entende como dinheiro e consegue somar a coluna
const emReais = (v: number) => `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const giftId = body?.giftId as string | undefined;
  const guestName = typeof body?.guestName === "string" ? body.guestName : "";

  const gift = GIFTS.find((g) => g.id === giftId);
  if (!gift) {
    return NextResponse.json({ error: "Presente não encontrado." }, { status: 404 });
  }

  try {
    await appendRow("Presentes", [
      agoraBrasilia(),
      gift.name,
      gift.price === null ? "Valor livre" : emReais(gift.price),
      textoSeguro(guestName) || "Não informado",
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao registrar presente.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
