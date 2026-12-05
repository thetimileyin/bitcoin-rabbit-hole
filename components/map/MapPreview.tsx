"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CategoryId } from "@/content/types";
import type { GraphEdge, GraphNode } from "@/lib/content";
import { ATLAS_RADIUS, atlasLayout, bounds, curvedEdge, neighbours } from "@/lib/graph-layout";

/**
 * Homepage preview of the whole map. Every node is a real link into the map.
 * Hover or focus a node to see what it connects to.
 */
export function MapPreview({
  nodes,
  edges,
  categories,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  categories: { id: CategoryId; name: string }[];
}) {
  const pos = useMemo(() => atlasLayout(nodes, categories.map((c) => c.id)), [nodes, categories]);
  const b = bounds(pos.values());
  const pad = 150;
  const vb = `${b.minX - pad} ${b.minY - pad} ${b.maxX - b.minX + pad * 2} ${b.maxY - b.minY + pad * 2}`;
  const [active, setActive] = useState<string | null>(null);
  const near = useMemo(
    () => (active ? new Set(neighbours(active, edges).map((n) => n.slug)) : null),
    [active, edges],
  );
  const activeNode = nodes.find((n) => n.slug === active);

  return (
    <div className="relative">
      <svg viewBox={vb} className="h-auto w-full" aria-labelledby="mp-t">
        <title id="mp-t">{`A preview of the exploration map: ${nodes.length} topics and ${edges.length} connections.`}</title>
        <g aria-hidden="true">
          {edges.map((e, i) => {
            const a = pos.get(e.from)!;
            const c = pos.get(e.to)!;
            const hot = active && (e.from === active || e.to === active);
            return (
              <path
                key={`${e.from}-${e.to}`}
                d={curvedEdge(a, c)}
                fill="none"
                pathLength={1}
                className="draw-in"
                style={{ animationDelay: `${200 + i * 14}ms` }}
                stroke={hot ? "var(--accent)" : "var(--ink)"}
                strokeOpacity={hot ? 0.95 : active ? 0.06 : 0.18}
                strokeWidth={hot ? 2.5 : 1.25}
              />
            );
          })}
        </g>
        <g aria-hidden="true">
          {categories.map((c, i) => {
            const a = -Math.PI / 2 + (i / categories.length) * Math.PI * 2;
            const r = ATLAS_RADIUS + 128;
            return (
              <text key={c.id} x={Math.cos(a) * r} y={Math.sin(a) * r} textAnchor="middle" dominantBaseline="middle" className="font-mono uppercase" fontSize="17" letterSpacing="0.06em" fill="var(--ink-3)" opacity={active ? 0.35 : 1}>
                {c.name.replace(" & Economics", "")}
              </text>
            );
          })}
        </g>
        {nodes.map((n) => {
          const p = pos.get(n.slug)!;
          const isActive = active === n.slug;
          const isNear = near?.has(n.slug);
          return (
            <Link
              key={n.slug}
              href={`/map?focus=${n.slug}`}
              aria-label={`${n.shortTitle}: open the map here`}
              onPointerEnter={() => setActive(n.slug)}
              onPointerLeave={() => setActive((s) => (s === n.slug ? null : s))}
              onFocus={() => setActive(n.slug)}
              onBlur={() => setActive(null)}
              className="outline-none"
            >
              <circle cx={p.x} cy={p.y} r={22} fill="transparent" />
              <circle
                cx={p.x}
                cy={p.y}
                r={isActive ? 11 : 7.5}
                fill={isActive ? "var(--accent)" : isNear ? "var(--ink)" : active ? "var(--paper-3)" : "var(--ink)"}
                stroke={isActive ? "var(--accent)" : "var(--ink)"}
                strokeWidth={1.5}
                style={{ transition: "r 160ms var(--ease-out), fill 160ms" }}
              />
              {(isActive || isNear) && (
                <text
                  x={p.x}
                  y={p.y - (isActive ? 20 : 15)}
                  textAnchor="middle"
                  fontSize={isActive ? 24 : 18}
                  fontWeight={isActive ? 600 : 500}
                  fill={isActive ? "var(--accent)" : "var(--ink)"}
                  stroke="var(--paper)"
                  strokeWidth={6}
                  paintOrder="stroke"
                >
                  {n.shortTitle}
                </text>
              )}
            </Link>
          );
        })}
      </svg>
      <p className="meta mt-3 min-h-5 text-ink-3" aria-live="polite">
        {activeNode ? (
          <>
            <span className="text-ink">{activeNode.shortTitle}</span> · {near?.size ?? 0} connections · click to explore
          </>
        ) : (
          <>{nodes.length} topics · {edges.length} connections · pick a point to explore</>
        )}
      </p>
    </div>
  );
}
