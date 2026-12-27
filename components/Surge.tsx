"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Fica verdadeiro na primeira vez que o elemento entra na tela. */
export function useEntrou(margem = "0px 0px -12% 0px") {
  const ref = useRef<HTMLDivElement>(null);
  const [entrou, setEntrou] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observador = new IntersectionObserver(
      ([e]) => {
        // boundingClientRect.top < 0: saltos por âncora passam direto pela seção
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          setEntrou(true);
          observador.disconnect();
        }
      },
      { rootMargin: margem },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, [margem]);

  return [ref, entrou] as const;
}

type SurgeProps = { children: ReactNode; className?: string; atraso?: number; de?: "baixo" | "esquerda" | "direita" | "zoom" };

export default function Surge({ children, className = "", atraso = 0, de = "baixo" }: SurgeProps) {
  const [ref, entrou] = useEntrou();
  return (
    <div ref={ref} className={`surge ${de} ${entrou ? "visivel" : ""} ${className}`} style={{ transitionDelay: `${atraso}ms` }}>
      {children}
    </div>
  );
}

/** Título de seção: as palavras sobem uma a uma. */
export function Titulo({ children, className = "" }: { children: string; className?: string }) {
  const [ref, entrou] = useEntrou();
  return (
    <div ref={ref} className={entrou ? "visivel" : ""}>
      <h2 className={`titulo ${className}`}>
        {children.split(" ").map((palavra, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className="titulo-palavra">
              <span style={{ transitionDelay: `${i * 130}ms` }}>{palavra}</span>
            </span>
          </span>
        ))}
      </h2>
    </div>
  );
}
