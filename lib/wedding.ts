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

export const COUPLE_LABEL = "Jéssica e Willian";
export const WEDDING_DAY_LABEL = "dia 24 de abril";

/** Prazo para confirmar presença (ex.: "10 de março de 2027"). Enquanto estiver null, a seção usa
 *  "até a data combinada". */
export const RSVP_DEADLINE_LABEL: string | null = null;

/** Quem tira dúvidas pelo WhatsApp (ex.: { name: "Ana", role: "da organização", whatsapp:
 *  "5554999999999", whatsappLabel: "(54) 99999-9999" }). Enquanto estiver null, o botão não aparece. */
export const CONTACT: { name: string; role: string; whatsapp: string; whatsappLabel: string } | null = null;

export function whatsappLink(numero: string, mensagem: string) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}
