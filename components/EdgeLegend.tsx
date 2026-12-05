import { EDGE_STYLE, type EdgeFamily } from "@/lib/relations";

/** Key for the three line styles used in every graph. */
export function EdgeLegend({ className = "" }: { className?: string }) {
  return (
    <ul className={`space-y-1.5 ${className}`} aria-label="How to read the lines">
      {(Object.keys(EDGE_STYLE) as EdgeFamily[]).map((f) => {
        const s = EDGE_STYLE[f];
        return (
          <li key={f} className="flex items-center gap-3 text-[12px] text-ink-2">
            <svg width="34" height="10" viewBox="0 0 34 10" aria-hidden="true" className="shrink-0">
              <line x1="1" y1="5" x2={s.arrow ? 26 : 33} y2="5" stroke="var(--ink)" strokeWidth={s.width} strokeDasharray={s.dash} strokeLinecap="round" />
              {s.arrow && <path d="M25 1.5 L32 5 L25 8.5 Z" fill="var(--ink)" />}
            </svg>
            {s.legend}
          </li>
        );
      })}
    </ul>
  );
}
