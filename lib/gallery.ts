export type Foto = {
  src: string;
  /** Altura do corte no cartão 4:5: 0% mostra o topo da foto, 50% (padrão) o meio. */
  corte?: string;
};

const foto = (nome: string, corte?: string): Foto => ({ src: `/images/casal/${nome}.jpg`, corte });

/** Fotos do carrossel, na ordem em que aparecem: alterna selfie com foto tirada por outra pessoa ou no
 *  espelho. Há mais selfies que as outras, então às vezes vêm duas seguidas, nunca três. As da mesma
 *  ocasião ficam separadas. */
export const COUPLE_GALLERY: Foto[] = [
  foto("casal-04"),
  foto("casal-10"),
  foto("casal-07"),
  foto("casal-24"),
  foto("casal-08"),
  foto("trem"),
  foto("casal-09"),
  foto("casal-12"),
  foto("casa-de-madeira"),
  foto("aniversario"),
  foto("luminaria"),
  foto("espelho", "9%"),
  foto("carro-inverno"),
  foto("arvore", "30%"),
  foto("casal-11"),
  foto("bar"),
  foto("copos-de-leite"),
  foto("gramado"),
  foto("casal-20"),
  foto("casal-18"),
  foto("casal-15", "35%"),
  foto("casal-14"),
  foto("bicicleta"),
  foto("casal-19"),
  foto("casal-17"),
  foto("jantar"),
  foto("casal-22"),
  foto("carro-vermelho"),
  foto("mirante"),
  foto("elevador"),
  foto("carro-inverno-2"),
  foto("casal-21"),
  foto("restaurante"),
  foto("casal-25", "20%"),
  foto("natal-espelho"),
  foto("em-casa"),
  foto("kerbfest"),
  foto("carro-em-dupla"),
  foto("beijinho", "8%"),
  foto("casal-06", "10%"),
  foto("casal-01", "5%"),
];
