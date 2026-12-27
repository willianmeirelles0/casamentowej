"use client";

import { useEffect } from "react";

/** Pausa as animações contínuas das seções que não estão na tela, para o celular gastar o fôlego só
 *  com o que a pessoa está vendo (regra .dormindo em globals.css). */
export default function PausaForaDaTela() {
  useEffect(() => {
    const observador = new IntersectionObserver((itens) => itens.forEach((e) => e.target.classList.toggle("dormindo", !e.isIntersecting)), { rootMargin: "15% 0px" });
    document.querySelectorAll("main section, footer").forEach((el) => observador.observe(el));
    return () => observador.disconnect();
  }, []);
  return null;
}
