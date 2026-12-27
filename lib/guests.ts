import { readRows, sheetsConfigurado } from "@/lib/sheets";
import { RSVP_DEADLINE } from "@/lib/wedding";

export type GuestGroup = {
  /** Nome do titular da linha na aba "Convidados" (chave do grupo). */
  key: string;
  /** Todas as pessoas do grupo: titular primeiro, depois acompanhantes (inclusive crianças). */
  members: string[];
  /** Até quando este convite pode responder. */
  prazo: number;
};

export type GuestMatch = { matched: string; group: GuestGroup };

const DEMO: string[][] = [
  ["Ana Paula Souza", "Marcos Souza, João Souza"],
  ["Marcos Souza", "Ana Paula Souza, João Souza"],
  ["Carla Menezes", ""],
  ["Fernanda Lima", "Rafael Lima"],
  ["Paula Novaes", "Pedro Novaes", "28/02/2027"],
];

/** Sem planilha configurada em desenvolvimento (ou com GUESTS_DEMO=1), usa a lista de exemplo e não grava nada. */
export function modoDemo() {
  return !sheetsConfigurado() && (process.env.NODE_ENV !== "production" || process.env.GUESTS_DEMO === "1");
}

let cache: { em: number; grupos: GuestGroup[] } | null = null;
const TTL = 60_000;

const limpar = (s: string) => s.replace(/\s+/g, " ").trim();

export function normalizar(s: string) {
  return limpar(s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase());
}

/** Lê a data da coluna C (28/02/2027, 28/02/27, 28/02 ou 2027-02-28) e devolve o fim daquele dia em
 *  Brasília. Só serve para estender: vazio, texto ou data anterior ao prazo geral valem o geral. */
export function lerPrazo(celula = ""): number {
  const iso = celula.match(/^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*$/);
  const br = celula.match(/^\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?\s*$/);
  if (!iso && !br) return RSVP_DEADLINE;
  let [ano, mes, dia] = iso ? iso.slice(1).map(Number) : [Number(br![3] ?? 2027), Number(br![2]), Number(br![1])];
  if (mes > 12) [mes, dia] = [dia, mes]; // planilha configurada em inglês: mês antes do dia
  if (ano < 100) ano += 2000;
  const dois = (n: number) => String(n).padStart(2, "0");
  const ms = Date.parse(`${ano}-${dois(mes)}-${dois(dia)}T23:59:59-03:00`);
  return Number.isNaN(ms) ? RSVP_DEADLINE : Math.max(ms, RSVP_DEADLINE);
}

export const aberto = (g: GuestGroup) => Date.now() <= g.prazo;

function montarGrupos(rows: string[][]): GuestGroup[] {
  const grupos: GuestGroup[] = [];
  for (const row of rows) {
    const titular = limpar(row[0] ?? "");
    if (!titular) continue;
    const membros = new Map([[normalizar(titular), titular]]);
    for (const nome of (row[1] ?? "").split(/[,;\n]/).map(limpar)) {
      if (nome && !membros.has(normalizar(nome))) membros.set(normalizar(nome), nome);
    }
    grupos.push({ key: titular, members: [...membros.values()], prazo: lerPrazo(row[2]) });
  }
  return grupos;
}

export async function carregarGrupos(): Promise<GuestGroup[]> {
  if (cache && Date.now() - cache.em < TTL) return cache.grupos;
  const grupos = montarGrupos(modoDemo() ? DEMO : await readRows("Convidados"));
  cache = { em: Date.now(), grupos };
  return grupos;
}

/** Busca por nome, sem acento e sem diferenciar maiúsculas. Encontra titulares e acompanhantes;
 *  se a pessoa tem a própria linha na planilha, essa linha tem preferência. */
export async function buscarConvidados(q: string, limite = 6): Promise<GuestMatch[]> {
  const termos = normalizar(q).split(" ").filter(Boolean);
  if (!termos.length) return [];
  const porPessoa = new Map<string, GuestMatch>();
  for (const group of await carregarGrupos()) {
    for (const pessoa of group.members) {
      const n = normalizar(pessoa);
      if (!termos.every((t) => n.includes(t))) continue;
      const existente = porPessoa.get(n);
      if (!existente || (pessoa === group.key && existente.group.key !== existente.matched)) {
        porPessoa.set(n, { matched: pessoa, group });
      }
    }
  }
  return [...porPessoa.values()].slice(0, limite);
}

export async function grupoPorChave(key: string) {
  return (await carregarGrupos()).find((g) => g.key === key) ?? null;
}
