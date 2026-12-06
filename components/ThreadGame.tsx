"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CategoryId } from "@/content/types";
import type { GraphEdge, GraphNode } from "@/lib/content";
import { ATLAS_RADIUS, atlasLayout, curvedEdge } from "@/lib/graph-layout";
import { relationLabel } from "@/lib/relations";
import { IconArrowRight } from "@/components/icons";

type Adj = Map<string, { slug: string; edge: GraphEdge }[]>;

/** Distance from `goal` to every topic, following connections in either direction. */
function distancesTo(goal: string, adj: Adj) {
  const dist = new Map([[goal, 0]]);
  const queue = [goal];
  while (queue.length) {
    const s = queue.shift()!;
    for (const { slug } of adj.get(s) ?? []) {
      if (!dist.has(slug)) {
        dist.set(slug, dist.get(s)! + 1);
        queue.push(slug);
      }
    }
  }
  return dist;
}

/** A random pair three or four connections apart, so there's a real puzzle but never a slog. */
function pickPair(slugs: string[], adj: Adj, avoid?: [string, string]): [string, string] {
  for (let tries = 0; tries < 400; tries++) {
    const goal = slugs[Math.floor(Math.random() * slugs.length)];
    const dist = distancesTo(goal, adj);
    const far = slugs.filter((s) => {
      const d = dist.get(s);
      return d !== undefined && d >= 3 && d <= 4;
    });
    if (!far.length) continue;
    const start = far[Math.floor(Math.random() * far.length)];
    if (avoid && avoid[0] === start && avoid[1] === goal) continue;
    return [start, goal];
  }
  return [slugs[0], slugs[slugs.length - 1]];
}

/**
 * Find the thread: two topics, and you build the path between them one
 * connection at a time, in as few steps as you can.
 */
export function ThreadGame({
  nodes,
  edges,
  categories,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  categories: { id: CategoryId; name: string }[];
}) {
  const bySlug = useMemo(() => new Map(nodes.map((n) => [n.slug, n])), [nodes]);
  const pos = useMemo(() => atlasLayout(nodes, categories.map((c) => c.id)), [nodes, categories]);
  const adj: Adj = useMemo(() => {
    const m: Adj = new Map(nodes.map((n) => [n.slug, []]));
    for (const e of edges) {
      m.get(e.from)?.push({ slug: e.to, edge: e });
      m.get(e.to)?.push({ slug: e.from, edge: e });
    }
    for (const list of m.values()) list.sort((a, b) => bySlug.get(a.slug)!.title.localeCompare(bySlug.get(b.slug)!.title));
    return m;
  }, [nodes, edges, bySlug]);

  const [pair, setPair] = useState<[string, string] | null>(null);
  const [path, setPath] = useState<string[]>([]);
  const [gaveUp, setGaveUp] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);

  const lastPair = useRef<[string, string] | undefined>(undefined);
  const newPair = useCallback(() => {
    const p = pickPair(nodes.map((n) => n.slug), adj, lastPair.current);
    lastPair.current = p;
    setPair(p);
    setPath([p[0]]);
    setGaveUp(false);
  }, [nodes, adj]);

  // Chosen on the client so every visit is a new puzzle.
  useEffect(() => newPair(), [newPair]);

  // After a move, the list under the pointer is replaced: put focus on the result line instead.
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) statusRef.current?.focus();
    moved.current = false;
  }, [path, gaveUp]);

  const dist = useMemo(() => (pair ? distancesTo(pair[1], adj) : new Map<string, number>()), [pair, adj]);

  if (!pair) return <div className="min-h-[70vh]" aria-busy="true" />;

  const [start, goal] = pair;
  const here = path[path.length - 1];
  const won = here === goal;
  const done = won || gaveUp;
  const steps = path.length - 1;
  const best = dist.get(start)!;
  const options = adj.get(here) ?? [];
  const optionSet = new Set(options.map((o) => o.slug));

  // The shortest thread, walked from the start downhill towards the goal.
  const shortest = [start];
  while (shortest[shortest.length - 1] !== goal) {
    const cur = shortest[shortest.length - 1];
    shortest.push(adj.get(cur)!.find((o) => dist.get(o.slug) === dist.get(cur)! - 1)!.slug);
  }

  const via = (a: string, b: string) => {
    const e = adj.get(a)!.find((o) => o.slug === b)!.edge;
    return relationLabel(e.type, e.from === a).toLowerCase();
  };

  function go(slug: string) {
    if (done || !optionSet.has(slug)) return;
    setPath((p) => [...p, slug]);
    setHover(null);
    moved.current = true;
  }

  const title = (s: string) => bySlug.get(s)!.shortTitle;
  const ext = ATLAS_RADIUS + 205;
  const side = 110;
  const vb = `${-ext - side} ${-ext + 10} ${(ext + side) * 2} ${ext * 2 - 40}`;
  const onPath = new Set(path);
  const labelled = new Set([...path, goal, ...(gaveUp ? shortest : []), ...(hover ? [hover] : [])]);

  const verdict = won
    ? steps === best
      ? `Found it in ${steps} steps. That's the shortest possible.`
      : `Found it in ${steps} steps. The shortest is ${best}.`
    : gaveUp
      ? `The shortest thread is ${best} steps.`
      : `Step ${steps}. The shortest is ${best} steps.`;

  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-10 pt-14 md:px-8 md:pt-20">
      <p className="kicker text-accent">Play</p>
      <h1 className="display mt-3 text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.98]">Find the thread.</h1>
      <p className="mt-4 max-w-[52ch] font-serif text-[1.25rem] leading-relaxed text-ink-2">
        Every topic connects to others. Get from one to the other through those connections, in as few steps as you can.
      </p>

      {/* The pair */}
      <div className="mt-10 grid border-[0.5px] border-rule sm:grid-cols-2">
        {[
          ["From", start],
          ["To", goal],
        ].map(([k, s], i) => (
          <div key={k} className={`min-w-0 px-4 py-4 md:px-5 ${i ? "border-t-[0.5px] border-rule sm:border-l-[0.5px] sm:border-t-0" : ""}`}>
            <p className="meta flex items-center gap-2 text-ink-3">
              {k}
              {i === 1 && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />}
            </p>
            <p className="mt-1 text-[1.5rem] font-semibold leading-tight tracking-[-0.02em]">{bySlug.get(s)!.title}</p>
            <p className="mt-1 text-[14px] leading-relaxed text-ink-2">{bySlug.get(s)!.shortDescription}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Controls first on small screens: they're the game. */}
        <div className="lg:order-2 lg:col-span-5">
          <p ref={statusRef} tabIndex={-1} aria-live="polite" className="text-[1.125rem] font-medium tracking-[-0.01em] outline-none">
            {verdict}
          </p>

          {!done && (
            <>
              <p className="meta mt-6 text-ink-3">From {title(here)}, go to</p>
              <ul className="mt-2">
                {options.map((o) => {
                  const isGoal = o.slug === goal;
                  return (
                    <li key={o.slug} className="border-t-[0.5px] border-rule">
                      <button
                        type="button"
                        onClick={() => go(o.slug)}
                        onPointerEnter={() => setHover(o.slug)}
                        onPointerLeave={() => setHover(null)}
                        onFocus={() => setHover(o.slug)}
                        onBlur={() => setHover(null)}
                        className="group flex w-full items-baseline gap-3 py-2.5 text-left"
                      >
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[16px] font-medium leading-snug transition-colors group-hover:text-accent ${isGoal ? "text-accent" : ""}`}>
                            {bySlug.get(o.slug)!.title}
                          </span>
                          <span className="meta mt-0.5 block text-ink-3">{relationLabel(o.edge.type, o.edge.from === here).toLowerCase()}</span>
                        </span>
                        {onPath.has(o.slug) && <span className="meta shrink-0 text-ink-3">visited</span>}
                        <IconArrowRight className="arrow shrink-0 text-ink-3 group-hover:text-accent" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {done && (
            <ol className="mt-6">
              {(won ? path : shortest).map((s, i, list) => (
                <li key={`${s}-${i}`}>
                  {i > 0 && (
                    <p className="meta flex items-center gap-2 py-1.5 pl-9 text-accent">
                      <span aria-hidden="true" className="h-4 w-px bg-accent" />
                      {via(list[i - 1], s)}
                    </p>
                  )}
                  <Link href={`/topics/${s}`} className="group flex items-baseline gap-4 border-t-[0.5px] border-rule py-2.5">
                    <span className="meta w-5 shrink-0 text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[1.125rem] font-medium leading-snug tracking-[-0.01em] transition-colors group-hover:text-accent">
                      {bySlug.get(s)!.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-6 flex flex-wrap gap-2 border-t-[0.5px] border-rule pt-5">
            {done ? (
              <button type="button" onClick={newPair} className="press group bg-ink px-5 py-3 text-[15px] font-medium text-paper bloom">
                Play again <IconArrowRight className="arrow" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setPath((p) => p.slice(0, -1))}
                  disabled={steps === 0}
                  className="press border-[0.5px] border-rule px-4 py-2 text-[14px] bloom disabled:pointer-events-none disabled:opacity-40"
                >
                  Undo
                </button>
                <button type="button" onClick={() => { moved.current = true; setGaveUp(true); }} className="press border-[0.5px] border-rule px-4 py-2 text-[14px] bloom">
                  Show the shortest
                </button>
                <button type="button" onClick={newPair} className="meta px-2 py-2 text-ink-3 hover:text-accent">
                  New pair
                </button>
              </>
            )}
          </div>
        </div>

        {/* The map: your thread so far, the goal, and where you can go next. */}
        <div className="lg:order-1 lg:col-span-7">
          <svg viewBox={vb} className="h-auto w-full" aria-hidden="true">
            {edges.map((e) => (
              <path key={`${e.from}-${e.to}`} d={curvedEdge(pos.get(e.from)!, pos.get(e.to)!)} fill="none" stroke="var(--ink)" strokeOpacity={0.07} strokeWidth={1.25} />
            ))}
            {!done &&
              options.map((o) => (
                <path
                  key={`opt-${o.slug}`}
                  d={curvedEdge(pos.get(here)!, pos.get(o.slug)!)}
                  fill="none"
                  stroke="var(--ink)"
                  strokeOpacity={hover === o.slug ? 0.7 : 0.25}
                  strokeWidth={1.5}
                />
              ))}
            {gaveUp &&
              shortest.slice(1).map((s, i) => (
                <path key={`best-${i}`} d={curvedEdge(pos.get(shortest[i])!, pos.get(s)!, 0.8)} fill="none" stroke="var(--ink)" strokeWidth={2.5} strokeDasharray="9 9" strokeLinecap="round" />
              ))}
            {path.slice(1).map((s, i) => (
              <path
                key={`p-${i}-${s}`}
                d={curvedEdge(pos.get(path[i])!, pos.get(s)!, 0.8)}
                fill="none"
                pathLength={1}
                className="draw-in"
                stroke="var(--accent)"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
            ))}
            {nodes.map((n) => {
              const p = pos.get(n.slug)!;
              const reachable = !done && optionSet.has(n.slug);
              return (
                <g
                  key={n.slug}
                  onClick={reachable ? () => go(n.slug) : undefined}
                  onPointerEnter={reachable ? () => setHover(n.slug) : undefined}
                  onPointerLeave={reachable ? () => setHover(null) : undefined}
                  className={reachable ? "cursor-pointer" : undefined}
                >
                  {reachable && <circle cx={p.x} cy={p.y} r={16} fill="transparent" />}
                  {reachable && <circle cx={p.x} cy={p.y} r={9} fill="none" stroke="var(--ink)" strokeOpacity={hover === n.slug ? 1 : 0.5} strokeWidth={1.5} />}
                  <circle cx={p.x} cy={p.y} r={5} fill="var(--ink)" opacity={reachable || onPath.has(n.slug) ? 0.9 : 0.22} />
                </g>
              );
            })}
            {/* The goal */}
            {(() => {
              const p = pos.get(goal)!;
              return (
                <g>
                  <circle cx={p.x} cy={p.y} r={22} fill="var(--accent)" opacity={0.18} />
                  <circle cx={p.x} cy={p.y} r={11} fill="var(--accent)" stroke="var(--paper)" strokeWidth={3} />
                </g>
              );
            })()}
            {/* You are here */}
            {!won &&
              (() => {
                const p = pos.get(here)!;
                return <circle cx={p.x} cy={p.y} r={10} fill="var(--ink)" stroke="var(--paper)" strokeWidth={3} />;
              })()}
            {[...labelled].map((s) => {
              const p = pos.get(s)!;
              const strong = s === goal || s === here || s === start;
              return (
                <text
                  key={`l-${s}`}
                  className="mp-label pointer-events-none"
                  x={p.x + Math.cos(p.angle) * 18}
                  y={p.y + Math.sin(p.angle) * 18 + 6}
                  textAnchor={Math.cos(p.angle) > 0.3 ? "start" : Math.cos(p.angle) < -0.3 ? "end" : "middle"}
                  fontSize={18}
                  fontWeight={strong ? 600 : 500}
                  fill={s === goal ? "var(--accent)" : "var(--ink)"}
                  stroke="var(--paper)"
                  strokeWidth={6}
                  paintOrder="stroke"
                >
                  {title(s)}
                </text>
              );
            })}
          </svg>
          <p className="meta mt-3 flex flex-wrap gap-x-5 gap-y-1 text-ink-3">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="h-[3px] w-6 bg-accent" /> your thread
            </span>
            {!done && (
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-3 w-3 rounded-full border-[1.5px] border-ink/50" /> next steps
              </span>
            )}
            {gaveUp && (
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-0 w-6 border-t-[2.5px] border-dashed border-ink" /> the shortest
              </span>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
