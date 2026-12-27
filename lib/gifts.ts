export type Gift = {
  id: string;
  txid: string;
  name: string;
  /** Um item por parágrafo. */
  description: string[];
  /** null = sem valor fixo; o convidado escolhe quanto enviar no app do banco. */
  price: number | null;
  /** Foto do topo do cartão, 1200 x 653 (ou qualquer medida na mesma proporção). */
  image?: string;
  /** No computador, ocupa a linha toda com a foto ao lado do texto. */
  wide?: boolean;
  /** Cartão marrom de destaque (para o presente de valor livre). */
  featured?: boolean;
};

export const GIFTS: Gift[] = [
  {
    id: "operacao-lua-de-mel",
    txid: "LUADEMEL",
    name: "Operação Lua de Mel: Rumo ao Vaticano",
    description: [
      "Ajude a realizar o sonho dos noivos de viajar até a Itália, receber a bênção do Papa e aproveitar a primeira viagem internacional do casal.",
      "Dependendo da generosidade dos convidados, a Jéssica já pretende estender o roteiro até a Alemanha. (Inclusive, já iniciou sua preparação linguística e sabe falar Alles Gute).",
      "Mas fiquem tranquilos: o Willian já está desenvolvendo um aplicativo de tradução para evitar que os dois passem fome ou peguem o trem errado.",
    ],
    price: 1500,
    image: "/images/gifts/lua-de-mel-vaticano.jpg",
    wide: true,
  },
  {
    id: "terapia-do-noivo",
    txid: "TERAPIANOIVO",
    name: "Terapia do Noivo",
    description: [
      "Vale um dia inteiro de pescaria, sem horário para voltar, sem ligações e com autorização prévia da esposa. Sujeito à revogação sem aviso prévio e sem direito a reembolso.",
    ],
    price: 180,
    image: "/images/gifts/terapia-do-noivo.jpg",
  },
  {
    id: "esposa-trofeu",
    txid: "ESPOSATROFEU",
    name: "Projeto Esposa Troféu",
    description: [
      "Ajude o Willian a comprar mais um equipamento de filmagem ou assinar mais uma ferramenta de inteligência artificial, na esperança de que a Jéssica precise trabalhar apenas meio turno. Afinal, com os cinco filhos que o Willian pretende ter, alguém precisará administrar a segunda empresa da família: a creche particular dos Meirelles.",
    ],
    price: 850,
    image: "/images/gifts/esposa-trofeu.jpg",
  },
  {
    id: "fundo-automotivo",
    txid: "FUNDOAUTOMOTIVO",
    name: "Fundo Automotivo do Noivo Incompreendido",
    description: [
      "Contribua para a aquisição daquele carro que o Willian pesquisa há meses e que, segundo ele, é uma oportunidade imperdível. Segundo a Jéssica, é apenas mais uma das 38 abas abertas no navegador. Aceitamos contribuições, pois a aprovação da esposa ainda está em análise.",
    ],
    price: 1000,
    image: "/images/gifts/fundo-automotivo.jpg",
  },
  {
    id: "coberta-da-razao-v2",
    txid: "COBERTARAZAO",
    name: "A Coberta da Razão",
    description: [
      "Para garantir que a noiva esteja sempre coberta de razão. Literalmente. Ao adquirir este presente, você declara publicamente que a Jéssica está certa, independentemente do assunto, e renuncia a qualquer possibilidade de recurso por parte do Willian.",
    ],
    price: 80,
    image: "/images/gifts/a-coberta-da-razao.jpg",
  },
  {
    id: "cappuccino",
    txid: "CAPPUCCINO",
    name: "Cappuccino com Preço de Almoço",
    description: [
      "Patrocine uma visita a mais uma cafeteria superfaturada, onde a decoração é impecável, o café é pequeno e o Willian precisa fingir que valeu cada centavo. Afinal, segundo a Jéssica, não estamos pagando pelo café, mas pela experiência.",
    ],
    price: 150,
    image: "/images/gifts/cappuccino.jpg",
  },
  {
    id: "operacao-sereia",
    txid: "OPERACAOSEREIA",
    name: "Operação Sereia: A Última Missão de Solteira",
    description: [
      "Contribua para a despedida de solteira da Jéssica na praia. O pacote inclui bronzeado, skincare, looks, centenas de fotos e despesas que, por questões de segurança financeira, não serão divulgadas ao noivo.",
    ],
    price: 500,
    image: "/images/gifts/operacao-sereia.jpg",
  },
  {
    id: "projeto-fitness",
    txid: "PROJETOFITNESS",
    name: "Projeto Fitness: Na Saúde, na Doença e no Burpee",
    description: [
      "Ajude os noivos a continuarem pagando mensalmente para sofrer voluntariamente, correr na rua, levantar peso e descobrir músculos que nem sabiam que existiam. Tudo isso para depois justificarem que merecem comer um hambúrguer.",
    ],
    price: 250,
    image: "/images/gifts/projeto-fitness.jpg",
  },
  {
    id: "quarta-love-premium",
    txid: "QUARTALOVE",
    name: "Quarta Love (Assinatura Premium)",
    description: [
      "Garanta a continuidade dos encontros românticos de quarta-feira, com jantar, sobremesa e proibição expressa de falar sobre clientes, campanhas, reuniões e boletos. Caso algum dos noivos mencione trabalho, deverá pagar a próxima Quarta Love.",
    ],
    price: 300,
    image: "/images/gifts/quarta-love.jpg",
  },
  {
    id: "fabrica-de-cpfs",
    txid: "FABRICACPFS",
    name: "Fábrica de CPFs: 2 sócios e 5 herdeiros",
    description: [
      "Patrocine o projeto de expansão familiar de um casal que achou uma excelente ideia casar, morar junto, trabalhar junto e compartilhar o mesmo CNPJ, tudo isso com o sonho de construir uma grande família. A meta do Willian é gerar 5 novos CPFs, enquanto a Jéssica ainda está analisando a viabilidade operacional do projeto.",
      "A previsão é de crescimento familiar, aumento das despesas e redução significativa das horas de sono.",
    ],
    price: 400,
    image: "/images/gifts/fabrica-de-cpfs.jpg",
  },
  {
    id: "pix-da-intuicao",
    txid: "PIXINTUICAO",
    name: "Pix da Intuição",
    description: ["Envie o que o seu coração mandar. Não se preocupe com o valor, o importante é que seja com amor."],
    price: null,
    featured: true,
  },
];
