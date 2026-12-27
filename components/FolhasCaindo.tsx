import type { CSSProperties } from "react";
import { FolhaParreira } from "@/components/icons/Parreira";

const CORES = ["#b99a5b", "#a9a276", "#cdb583"];

/** Folhas de parreira de outono descendo pela seção. Posições fixas para o servidor e o
 *  navegador desenharem o mesmo. */
export default function FolhasCaindo({ quantas = 7 }: { quantas?: number }) {
  return (
    <div className="folhas pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: quantas }, (_, i) => (
        <svg
          key={i}
          viewBox="-14 -16 28 34"
          className="folha-caindo opacity-35"
          style={{ left: `${(i * 37 + 6) % 94}%`, width: 15 + ((i * 5) % 11), "--dur": `${34 + ((i * 7) % 17)}s`, "--ini": `${-i * 6.3}s` } as CSSProperties}
        >
          <FolhaParreira cor={CORES[i % 3]} nervura="#fdfaf3" />
        </svg>
      ))}
    </div>
  );
}
