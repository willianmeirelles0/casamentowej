export const CHAVE_CONVITE = "cwj_v2_convite_aberto";

/** Roda antes da primeira pintura: decide se a capa do convite aparece. É pulada quando o link
 *  já aponta para uma seção, quando o convite já foi aberto nesta aba ou quando o visitante
 *  prefere menos movimento. */
export const SCRIPT_DECIDE_CAPA = `(function(){var d=document.documentElement,a=false;try{a=sessionStorage.getItem("${CHAVE_CONVITE}")==="1"}catch(e){}
d.dataset.capa=(a||location.hash.length>1||matchMedia("(prefers-reduced-motion: reduce)").matches)?"pular":"mostrar"})()`;
