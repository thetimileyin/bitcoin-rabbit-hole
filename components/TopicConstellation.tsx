import { IconArrowUpRight } from "@/components/icons";
import Link from "next/link";
import type { Topic } from "@/content/types";
import type { Connection } from "@/lib/content";
import { edgeStyle } from "@/lib/relations";

/**
 * A small map of this topic and everything it touches, shown beside the lesson.
 * Every neighbour is a real link, and the line style says what kind of relationship it is.
 */
export function TopicConstellation({ topic, connections }: { topic: Topic; connections: Connection[] }) {
  const R = 118;
  const n = connections.length;
  const pts = connections.map((c, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + (n % 2 === 0 ? Math.PI / n : 0);
    return { c, a, x: Math.cos(a) * R, y: Math.sin(a) * R };
  });

  return (
    <figure className="constellation">
      <div className="mx-auto max-w-md px-4 py-6 md:px-8 lg:max-w-none">
      <svg viewBox="-218 -165 436 330" className="h-auto w-full" role="group" aria-label={`${topic.shortTitle} and its ${n} connections`}>
        <defs>
          <marker id="tc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill="var(--ink)" />
          </marker>
        </defs>
        <circle r={R} fill="none" stroke="var(--rule)" strokeDasharray="2 6" aria-hidden="true" />

        {pts.map(({ c, a, x, y }) => {
          const st = edgeStyle(c.type);
          const len = Math.hypot(x, y);
          const ux = x / len;
          const uy = y / len;
          // Trim lines so arrowheads sit outside the dots; arrows point from source to target.
          const near = [ux * 16, uy * 16];
          const far = [x - ux * 11, y - uy * 11];
          const [sx, sy, ex, ey] = c.outgoing ? [...near, ...far] : [...far, ...near];
          const cos = Math.cos(a);
          const anchor = cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle";
          const lines = wrap(c.topic.shortTitle);
          const lx = anchor === "start" ? 13 : anchor === "end" ? -13 : 0;
          const ly = anchor === "middle" ? (Math.sin(a) > 0 ? 25 : -14 - (lines.length - 1) * 15) : 4.5 - (lines.length - 1) * 7.5;
          return (
            <Link key={c.topic.slug} href={`/topics/${c.topic.slug}`} className="tc-node" aria-label={`${c.label}: ${c.topic.shortTitle}`}>
              <line
                className="tc-edge"
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                stroke="var(--ink)"
                strokeWidth={st.width}
                strokeDasharray={st.dash}
                strokeLinecap="round"
                markerEnd={st.arrow ? "url(#tc-arrow)" : undefined}
              />
              <g transform={`translate(${x} ${y})`}>
                <circle r={24} fill="transparent" />
                <circle className="tc-dot" r={6.5} fill="var(--ink)" />
                <text x={lx} y={ly} textAnchor={anchor} fontSize="13.5" fill="var(--ink)" stroke="var(--paper)" strokeWidth={5} paintOrder="stroke" className="tc-label">
                  {lines.map((l, j) => (
                    <tspan key={j} x={lx} dy={j === 0 ? 0 : 15}>{l}</tspan>
                  ))}
                </text>
              </g>
            </Link>
          );
        })}

        <g aria-hidden="true">
          <circle r={20} fill="var(--accent)" opacity="0.14" className="tc-halo" />
          <circle r={10} fill="var(--accent)" />
        </g>
      </svg>
      </div>
      <figcaption className="meta flex min-h-12 items-center justify-between gap-4 border-t border-rule px-4 text-ink-3 md:px-8">
        <span>{n} connections</span>
        <Link href={`/map?focus=${topic.slug}`} className="group text-ink hover:text-accent">
          Open in the map <IconArrowUpRight className="arrow" />
        </Link>
      </figcaption>
    </figure>
  );
}

function wrap(label: string): string[] {
  if (label.length <= 12 || !label.includes(" ")) return [label];
  const mid = label.length / 2;
  let best = -1;
  for (let i = 0; i < label.length; i++) {
    if (label[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  }
  return [label.slice(0, best), label.slice(best + 1)];
}
