"use client";

import { useEffect, useState } from "react";
import PlayerMusica from "@/components/experiencia/PlayerMusica";
import Monograma from "@/components/icons/Monograma";

const LINKS = [
  { href: "#historia", label: "Nossa história" },
  { href: "#grande-dia", label: "O grande dia" },
  { href: "#cores", label: "Cores reservadas" },
  { href: "#local", label: "Local" },
  { href: "#presentes", label: "Presentes" },
  { href: "#confirmar-presenca", label: "Confirmar presença" },
];

export default function Navbar() {
  const [rolou, setRolou] = useState(false);
  const [noite, setNoite] = useState(false);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const anoitece = document.getElementById("presentes");
    const aoRolar = () => {
      setRolou(window.scrollY > window.innerHeight * 0.8);
      const topo = anoitece?.getBoundingClientRect().top ?? Infinity;
      setNoite(topo < 56);
      // o Safari pinta com o fundo da página a faixa em volta da barra de endereço
      document.documentElement.dataset.fundo = topo < window.innerHeight * 0.5 ? "noite" : "dia";
    };
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto]);

  const solido = rolou || aberto;

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-colors duration-500 ${
        solido
          ? noite && !aberto
            ? "bg-noite text-ouro-claro"
            : "bg-papel text-cafe"
          : "text-papel [text-shadow:0_1px_8px_rgb(29_18_48/0.7)] [&_svg]:drop-shadow-[0_1px_4px_rgb(29_18_48/0.6)]"
      }`}
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
        <a href="#topo" onClick={() => setAberto(false)} aria-label="Jéssica e Willian, voltar ao início" className="flex h-11 items-center">
          <Monograma className={`h-11 ${solido && !(noite && !aberto) ? "text-ouro-escuro" : ""}`} reforco={22} />
        </a>

        <div className="flex items-center gap-1 lg:order-last">
          <PlayerMusica />

        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          className="-mr-2 grid h-11 w-11 place-items-center lg:hidden"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={aberto}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M3 8H21" className="origin-center transition-transform duration-300" style={aberto ? { transform: "translateY(4px) rotate(45deg)" } : undefined} />
            <path d="M3 16H21" className="origin-center transition-transform duration-300" style={aberto ? { transform: "translateY(-4px) rotate(-45deg)" } : undefined} />
          </svg>
        </button>
        </div>

        <ul className="hidden items-center gap-7 text-base lg:ml-auto lg:mr-5 lg:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="underline-offset-4 hover:underline">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {aberto && (
        <ul className="flex h-[calc(100svh-3.5rem)] flex-col justify-center gap-2 px-6 pb-20 lg:hidden">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => setAberto(false)} className="block py-2 font-titulo text-[clamp(1.9rem,9vw,2.6rem)] leading-none tracking-[-0.02em]">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
