import { readRows, sheetsConfigurado } from "@/lib/sheets";

export type GuestGroup = {
  /** Nome do titular da linha na aba "Convidados" (chave do grupo). */
  key: string;
  /** Todas as pessoas do grupo: titular primeiro, depois acompanhantes (inclusive crianças). */
  members: string[];
};

export type GuestMatch = { matched: string; group: GuestGroup };

const DEMO: string[][] = [
  ["Ana Paula Souza", "Marcos Souza, João Souza"],
  ["Marcos Souza", "Ana Paula Souza, João Souza"],
  ["Carla Menezes", ""],
  ["Fernanda Lima", "Rafael Lima"],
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

function montarGrupos(rows: string[][]): GuestGroup[] {
  const grupos: GuestGroup[] = [];
  for (const row of rows) {
    const titular = limpar(row[0] ?? "");
    if (!titular) continue;
    const membros = new Map([[normalizar(titular), titular]]);
    for (const nome of (row[1] ?? "").split(/[,;\n]/).map(limpar)) {
      if (nome && !membros.has(normalizar(nome))) membros.set(normalizar(nome), nome);
    }
    grupos.push({ key: titular, members: [...membros.values()] });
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
