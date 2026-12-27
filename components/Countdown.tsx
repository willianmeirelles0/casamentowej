"use client";

import { useSyncExternalStore } from "react";
import { getServerSnapshot, getSnapshot, subscribe, type TimeLeft } from "@/lib/countdownStore";

const MENORES: { key: keyof TimeLeft; label: string }[] = [
  { key: "hours", label: "horas" },
  { key: "minutes", label: "minutos" },
  { key: "seconds", label: "segundos" },
];

export default function Countdown() {
  const falta = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div className="text-center text-vinho" role="timer" aria-live="off">
      <p className="font-titulo text-[clamp(4.2rem,21vw,6.6rem)] font-medium leading-[0.85] tracking-[-0.04em] [font-variant-numeric:lining-nums]">
        {falta.days}
      </p>
      <p className="mt-1 text-base text-tinta">dias</p>
      <div className="mt-3 flex justify-center gap-1">
        {MENORES.map(({ key, label }) => (
          <div key={key} className="w-[3.6rem]">
            <span className="block font-titulo text-[1.7rem] leading-none [font-variant-numeric:lining-nums_tabular-nums]">
              {String(falta[key]).padStart(2, "0")}
            </span>
            <span className="mt-1 block text-[0.78rem] text-tinta/80">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
