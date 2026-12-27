export type Foto = {
  src: string;
  /** Altura do corte no cartão 4:5: 0% mostra o topo da foto, 50% (padrão) o meio. */
  corte?: string;
};

const foto = (nome: string, corte?: string): Foto => ({ src: `/images/casal/${nome}.jpg`, corte });

/** Fotos do carrossel, na ordem em que aparecem. As da mesma ocasião ficam separadas. */
export const COUPLE_GALLERY: Foto[] = [
  foto("casal-04"),
  foto("casal-06", "10%"),
  foto("casal-07"),
  foto("casal-08"),
  foto("casal-09"),
  foto("casal-10"),
  foto("casal-11"),
  foto("casal-12"),
  foto("casal-14"),
  foto("casal-15", "35%"),
  foto("casal-16"),
  foto("casal-17"),
  foto("casal-18"),
  foto("casal-19"),
  foto("casal-20"),
  foto("casal-21"),
  foto("casal-22"),
  foto("casal-23"),
  foto("casal-24"),
  foto("casal-25", "20%"),
  foto("arvore", "30%"),
  foto("elevador"),
  foto("gramado"),
  foto("em-casa"),
  foto("carro-em-dupla"),
  foto("bicicleta"),
  foto("jantar"),
  foto("carro-inverno"),
  foto("mirante"),
  foto("trem"),
  foto("carro-vermelho"),
  foto("restaurante"),
  foto("carro-inverno-2"),
  foto("beijinho", "8%"),
  foto("casal-01", "5%"),
];
