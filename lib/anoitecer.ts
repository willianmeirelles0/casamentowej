/** Degradê do dia para a noite entre "Local" e "Presentes": marfim da manhã, as cores do pôr do sol
 *  da abertura e o roxo da noite. São amostras em passos iguais de uma curva suave (OKLab), para não
 *  haver faixa marcada nem cinza no meio. */
const CORES = [
  "#ece1cd", "#efe0c5", "#f2dfbd", "#f4deb6", "#f5dcb4", "#f3d7b1", "#efcfac", "#e8c5a6",
  "#e1bca2", "#d8b3a2", "#cdaaa6", "#c09fa9", "#b194a8", "#9d89a5", "#887c9f", "#756d96",
  "#64598a", "#53457c", "#44356b", "#36285a", "#2b1d4b", "#22153a", "#1d1230",
];

/** Altura total do degradê e quanto dela fica na seção "Local"; o resto continua atrás do envelope. */
const TOTAL = 52;
const NO_LOCAL = 40;
/** "Presentes" cobre os últimos 0.5rem de "Local" (o -mt-2 da seção), para não haver emenda. */
const SOBREPOE = 0.5;

const paradas = (posicao: (rem: number) => string) => CORES.map((c, i) => `${c} ${posicao((i / (CORES.length - 1)) * TOTAL)}`).join(", ");

export const FUNDO_LOCAL = `linear-gradient(180deg, var(--creme) 0, ${paradas((r) => `calc(100% - ${(NO_LOCAL - r).toFixed(2)}rem)`)})`;
export const FUNDO_PRESENTES = `linear-gradient(180deg, ${paradas((r) => `${(r - NO_LOCAL + SOBREPOE).toFixed(2)}rem`)})`;
