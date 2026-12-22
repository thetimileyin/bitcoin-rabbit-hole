"use client";

import Link from "next/link";
import { IconArrowUpRight } from "@/components/icons";
import { useMemo, useState } from "react";
import type { CategoryId } from "@/content/types";
import type { GraphEdge, GraphNode } from "@/lib/content";
import { ATLAS_RADIUS, atlasLayout, curvedEdge, neighbours } from "@/lib/graph-layout";

/**
 * Homepage preview of the whole map. Every node is a real link into the map.
 * Hover or focus a node to see what it connects to. On phones the dots are too
 * small to tap and the labels too small to read, so the whole picture becomes
 * one link to the map and the in-picture labels are hidden.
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
  // Symmetric frame with room for the category labels that sit outside the clusters.
  const ext = ATLAS_RADIUS + 222;
  const vb = `${-ext} ${-ext + 10} ${ext * 2} ${ext * 2 - 40}`;
  const [active, setActive] = useState<string | null>(null);
  const near = useMemo(
    () => (active ? new Set(neighbours(active, edges).map((n) => n.slug)) : null),
    [active, edges],
  );
  const activeNode = nodes.find((n) => n.slug === active);
  // Hubs: the most connected topics keep their labels, so the preview reads before you touch it.
  const degree = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of edges) {
      m.set(e.from, (m.get(e.from) ?? 0) + 1);
      m.set(e.to, (m.get(e.to) ?? 0) + 1);
    }
    return m;
  }, [edges]);
  const hubs = useMemo(() => {
    // One label per category cluster: its most connected topic.
    const best = new Map<string, string>();
    for (const n of nodes) {
      const cur = best.get(n.category);
      if (!cur || (degree.get(n.slug) ?? 0) > (degree.get(cur) ?? 0)) best.set(n.category, n.slug);
    }
    return new Set(best.values());
  }, [nodes, degree]);

  return (
    <div className="flex h-full flex-col">
      <div className="relative my-auto px-4 py-6 md:px-6">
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
            // Diagonal labels sit further out, clear of their cluster's top labels; the frame has room there.
            const r = ATLAS_RADIUS + 168 + 45 * Math.abs(Math.sin(2 * a));
            return (
              <text key={c.id} x={Math.round(Math.cos(a) * r * 100) / 100} y={Math.round(Math.sin(a) * r * 100) / 100} textAnchor="middle" dominantBaseline="middle" className="mp-label font-sans tabular-nums uppercase" fontSize="17" letterSpacing="0.06em" fill="var(--ink-3)" opacity={active ? 0.35 : 1}>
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
              className="mp-node outline-none"
            >
              <circle cx={p.x} cy={p.y} r={22} fill="transparent" />
              <circle
                cx={p.x}
                cy={p.y}
                r={(isActive ? 4 : 0) + 5 + (degree.get(n.slug) ?? 3) * 0.95}
                fill={isActive ? "var(--accent)" : isNear ? "var(--ink)" : active ? "var(--paper-3)" : "var(--ink)"}
                stroke={isActive ? "var(--accent)" : "var(--ink)"}
                strokeWidth={1.5}
                style={{ transition: "r 160ms var(--ease-out), fill 160ms" }}
              />
              {(isActive || isNear || (!active && hubs.has(n.slug))) && (
                <text
                  className="mp-label"
                  x={p.x}
                  y={p.y - (isActive ? 24 : 18)}
                  textAnchor="middle"
                  fontSize={isActive ? 26 : 19}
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
      {/* Phones: the whole picture is one link to the map. */}
      <Link href="/map" aria-label="Open the exploration map" className="absolute inset-0 sm:hidden" />
      </div>
      {/* The cell's bottom row: counts left, prompt (or the hovered topic) right. */}
      <div className="meta flex min-h-12 items-center justify-between gap-4 border-t border-rule px-4 text-ink-3 md:px-6" aria-live="polite">
        <span>
          {nodes.length} topics · {edges.length} links
        </span>
        {activeNode ? (
          <span className="flex items-center gap-1.5 text-right">
            <span className="text-ink">{activeNode.shortTitle}</span>
            <span>{near?.size ?? 0} links</span>
            <IconArrowUpRight className="text-accent" />
          </span>
        ) : (
          <Link href="/map" className="group flex items-center gap-1.5 text-ink hover:text-accent">
            <span className="hidden sm:inline">Pick a point, or open the map</span>
            <span className="sm:hidden">Open the map</span>
            <IconArrowUpRight className="arrow" />
          </Link>
        )}
      </div>
    </div>
  );
}
