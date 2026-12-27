export const COUPLE = {
  bride: "Jéssica Andrioli",
  groom: "Willian Meirelles",
};

/** Ceremony start, used both for display and as the countdown target. */
export const WEDDING_DATE_ISO = "2027-04-24T15:30:00-03:00";

export const CEREMONY = {
  venueName: "Igreja São Bento",
  address: "R. Xingu, 610, São Bento, Bento Gonçalves, RS, 95700-000",
  time: "15h30",
  mapQuery: "Igreja São Bento, R. Xingu, 610, São Bento, Bento Gonçalves, RS, 95700-000",
};

export const RECEPTION = {
  venueName: "Casa da Serra Restaurante",
  address: "Linha Palmeiro, 420, Rodovia VRS 855, Caminhos de Pedra, Bento Gonçalves, RS, 95714-000",
  reference: "ao lado da Casa da Ovelha",
  mapQuery:
    "Casa da Serra Restaurante, Linha Palmeiro, 420, Rodovia VRS 855, Caminhos de Pedra, Bento Gonçalves, RS, 95714-000",
};

export const WEDDING_DAY_LABEL = "dia 24 de abril";

/** Fim do prazo geral para confirmar presença. Depois dele o RSVP trava; convites com data própria
 *  na coluna C da aba "Convidados" continuam abertos até ela (ver lib/guests.ts). */
export const RSVP_DEADLINE = Date.parse("2027-01-31T23:59:59-03:00");

/** Ex.: "31 de janeiro de 2027". */
export function dataPorExtenso(ms: number) {
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" }).format(ms);
}
