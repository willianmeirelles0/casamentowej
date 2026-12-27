"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type SurgeProps = { children: ReactNode; className?: string; atraso?: number; desfoque?: boolean };

export default function Surge({ children, className = "", atraso = 0, desfoque = true }: SurgeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observador = new IntersectionObserver(
      ([e]) => {
        // boundingClientRect.top < 0: saltos por âncora passam direto pela seção
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          setVisivel(true);
          observador.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={ref} className={`surge ${desfoque ? "" : "nitido"} ${visivel ? "visivel" : ""} ${className}`} style={{ transitionDelay: `${atraso}ms` }}>
      {children}
    </div>
  );
}
