"use client";

import Link from "next/link";
import { RandomLink } from "@/components/RandomLink";
import { useEffect, useMemo, useState } from "react";
import type { CategoryId } from "@/content/types";
import type { GraphEdge, GraphNode } from "@/lib/content";
import { ATLAS_RADIUS, atlasLayout, curvedEdge } from "@/lib/graph-layout";
import { relationLabel } from "@/lib/relations";
import { clearTrail, useTrail } from "@/lib/trail";
import { IconArrowDownRight, IconArrowRight } from "@/components/icons";

interface Step {
  slug: string;
  node: GraphNode;
  /** How this step follows the previous one: a relationship label, or null when chance brought you here. */
  via: string | null;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Your session's path through the collection, drawn across the whole map.
 * Solid lines follow a real connection; dashed lines are jumps by chance.
 */
export function YourFall({
  nodes,
  edges,
  categories,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  categories: { id: CategoryId; name: string }[];
}) {
  const trail = useTrail();
  const [ready, setReady] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  useEffect(() => setReady(true), []);

  const bySlug = useMemo(() => new Map(nodes.map((n) => [n.slug, n])), [nodes]);
  const pos = useMemo(() => atlasLayout(nodes, categories.map((c) => c.id)), [nodes, categories]);

  const steps: Step[] = useMemo(() => {
    const out: Step[] = [];
    trail.forEach((slug, i) => {
      const node = bySlug.get(slug);
      if (!node) return;
      const prev = out[out.length - 1]?.slug;
      let via: string | null = null;
      if (i > 0 && prev) {
        const e = edges.find((e) => (e.from === prev && e.to === slug) || (e.from === slug && e.to === prev));
        via = e ? relationLabel(e.type, e.from === prev) : null;
      }
      out.push({ slug, node, via });
    });
    return out;
  }, [trail, bySlug, edges]);

  const unique = [...new Set(steps.map((s) => s.slug))];
  const cats = new Set(steps.map((s) => s.node.category));
  const minutes = unique.reduce((m, s) => m + (bySlug.get(s)?.readingTime ?? 0), 0);
  const jumps = steps.slice(1).filter((s) => s.via === null).length;
  const firstSeen = new Map<string, number>();
  steps.forEach((s, i) => !firstSeen.has(s.slug) && firstSeen.set(s.slug, i + 1));

  const ext = ATLAS_RADIUS + 205;
  // Extra room at the sides: visited labels sit outward from their clusters.
  const side = 110;
  const vb = `${-ext - side} ${-ext + 10} ${(ext + side) * 2} ${ext * 2 - 40}`;

  function download() {
    const W = 1080, H = 1350;
    const pts = [...pos.values()];
    const minX = Math.min(...pts.map((p) => p.x)) - 230, maxX = Math.max(...pts.map((p) => p.x)) + 230;
    const minY = Math.min(...pts.map((p) => p.y)) - 60, maxY = Math.max(...pts.map((p) => p.y)) + 60;
    const box = { x: 60, y: 300, w: W - 120, h: 820 };
    const k = Math.min(box.w / (maxX - minX), box.h / (maxY - minY));
    const ox = box.x + (box.w - (maxX - minX) * k) / 2 - minX * k;
    const oy = box.y + (box.h - (maxY - minY) * k) / 2 - minY * k;
    const P = (slug: string) => {
      const p = pos.get(slug)!;
      return { x: ox + p.x * k, y: oy + p.y * k, angle: p.angle };
    };
    const ink = "#e6e6e6", dim = "#939393", accent = "#ff7240", bg = "#181818";
    const font = "font-family='-apple-system, Helvetica Neue, Helvetica, Arial, sans-serif'";
    let svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'><rect width='100%' height='100%' fill='${bg}'/>`;
    svg += `<text x='60' y='96' ${font} font-size='26' letter-spacing='3' fill='${accent}'>MY FALL DOWN THE BITCOIN RABBIT HOLE</text>`;
    svg += `<text x='60' y='190' ${font} font-size='84' font-weight='600' letter-spacing='-2' fill='${ink}'>${steps.length} ${steps.length === 1 ? "topic" : "topics"} deep</text>`;
    svg += `<text x='60' y='246' ${font} font-size='28' fill='${dim}'>${cats.size} ${cats.size === 1 ? "category" : "categories"} · ${minutes} min of reading${jumps ? ` · ${jumps} by chance` : ""}</text>`;
    for (const e of edges) {
      const a = P(e.from), b = P(e.to);
      svg += `<line x1='${a.x}' y1='${a.y}' x2='${b.x}' y2='${b.y}' stroke='${ink}' stroke-opacity='0.08' stroke-width='1.5'/>`;
    }
    for (const n of nodes) {
      const p = P(n.slug);
      svg += `<circle cx='${p.x}' cy='${p.y}' r='5' fill='${ink}' fill-opacity='${firstSeen.has(n.slug) ? 1 : 0.25}'/>`;
    }
    steps.slice(1).forEach((s, i) => {
      const a = P(steps[i].slug), b = P(s.slug);
      svg += `<line x1='${a.x}' y1='${a.y}' x2='${b.x}' y2='${b.y}' stroke='${accent}' stroke-width='4' stroke-linecap='round'${s.via ? "" : " stroke-dasharray='10 10'"}/>`;
    });
    for (const [slug, n] of firstSeen) {
      const p = P(slug);
      const last = slug === steps[steps.length - 1].slug;
      svg += `<circle cx='${p.x}' cy='${p.y}' r='${last ? 14 : 10}' fill='${last ? accent : ink}' stroke='${bg}' stroke-width='3'/>`;
      // Outward from the cluster, like the page, so neighbouring labels don't collide.
      const cx = Math.cos(p.angle), cy = Math.sin(p.angle);
      const anchor = cx > 0.35 ? "start" : cx < -0.35 ? "end" : "middle";
      const lx = p.x + cx * 22, ly = p.y + cy * 22 + 8;
      svg += `<text x='${lx}' y='${ly}' text-anchor='${anchor}' ${font} font-size='22' font-weight='500' fill='${ink}' stroke='${bg}' stroke-width='6' paint-order='stroke'>${n}. ${esc(bySlug.get(slug)!.shortTitle)}</text>`;
    }
    const day = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    svg += `<text x='60' y='${H - 70}' ${font} font-size='24' fill='${dim}'>From ${esc(steps[0].node.shortTitle)} to ${esc(steps[steps.length - 1].node.shortTitle)}</text>`;
    svg += `<text x='${W - 60}' y='${H - 70}' text-anchor='end' ${font} font-size='24' fill='${dim}'>Bitcoin Rabbit Hole · ${day}</text></svg>`;

    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = W * 2;
      c.height = H * 2;
      const ctx = c.getContext("2d")!;
      ctx.scale(2, 2);
      ctx.drawImage(img, 0, 0);
      c.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "my-bitcoin-rabbit-hole.png";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  if (!ready) return <div className="min-h-[70vh]" aria-busy="true" />;

  if (steps.length === 0) {
    return (
      <section className="mx-auto max-w-[1400px] px-4 pb-10 pt-14 md:px-8 md:pt-24">
        <p className="kicker text-accent">Your fall</p>
        <h1 className="display mt-3 max-w-[16ch] text-[clamp(2.25rem,6vw,4.5rem)] leading-[1]">You haven't fallen yet.</h1>
        <p className="mt-6 max-w-[48ch] font-sans text-[1.25rem] leading-relaxed text-ink-2">
          Read a topic, then another. Your path appears here, drawn across the whole map, ready to save as an image.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          <RandomLink className="press group bg-ink px-5 py-3 text-[15px] font-medium text-paper bloom">
            Take me somewhere <IconArrowDownRight className="arrow" />
          </RandomLink>
          <Link href="/topics/pizza-transaction" className="press group border-[0.5px] border-rule px-5 py-3 text-[15px] bloom">
            Start at the pizza <IconArrowRight className="arrow" />
          </Link>
        </div>
      </section>
    );
  }

  const first = steps[0].node, last = steps[steps.length - 1].node;
  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-10 pt-14 md:px-8 md:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="min-w-0">
          <p className="kicker text-accent">Your fall</p>
          <h1 className="display mt-3 text-[clamp(2.25rem,6vw,4.5rem)] leading-[1]">
            {steps.length} {steps.length === 1 ? "topic" : "topics"} deep.
          </h1>
          <p className="mt-4 max-w-[52ch] font-sans text-[1.25rem] leading-relaxed text-ink-2">
            From {first.shortTitle} to {last.shortTitle}
            {cats.size > 1 ? `, across ${cats.size} categories` : ""}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={download} className="press group bg-ink px-5 py-3 text-[15px] font-medium text-paper bloom">
            Save as image <IconArrowDownRight className="arrow" />
          </button>
          <RandomLink className="press group border-[0.5px] border-rule px-5 py-3 text-[15px] bloom">
            Keep falling <IconArrowDownRight className="arrow" />
          </RandomLink>
        </div>
      </div>

      <dl className="mt-10 grid grid-cols-2 gap-[0.5px] border-[0.5px] border-rule bg-rule sm:grid-cols-4">
        {[
          ["Topics read", String(unique.length)],
          ["Categories", `${cats.size} of ${categories.length}`],
          ["Reading", `${minutes} min`],
          ["By chance", String(jumps)],
        ].map(([k, v]) => (
          <div key={k} className="bg-paper px-4 py-4 md:px-5">
            <dt className="meta text-ink-3">{k}</dt>
            <dd className="mt-1 text-[1.75rem] font-semibold tracking-[-0.02em]">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <svg viewBox={vb} className="h-auto w-full" role="img" aria-label={`Your path across the map: ${steps.map((s) => s.node.shortTitle).join(", then ")}.`}>
            <g aria-hidden="true">
              {edges.map((e) => (
                <path key={`${e.from}-${e.to}`} d={curvedEdge(pos.get(e.from)!, pos.get(e.to)!)} fill="none" stroke="var(--ink)" strokeOpacity={0.07} strokeWidth={1.25} />
              ))}
              {nodes.map((n) => {
                const p = pos.get(n.slug)!;
                return <circle key={n.slug} cx={p.x} cy={p.y} r={5} fill="var(--ink)" opacity={firstSeen.has(n.slug) ? 0 : 0.22} />;
              })}
              {steps.slice(1).map((s, i) => (
                s.via ? (
                  <path
                    key={i}
                    d={curvedEdge(pos.get(steps[i].slug)!, pos.get(s.slug)!, 0.8)}
                    fill="none"
                    pathLength={1}
                    className="draw-in"
                    style={{ animationDelay: `${150 + i * 160}ms` }}
                    stroke="var(--accent)"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                  />
                ) : (
                  // A jump by chance: dashed, so it can't use the draw-in dash trick.
                  <path
                    key={i}
                    d={curvedEdge(pos.get(steps[i].slug)!, pos.get(s.slug)!, 0.8)}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={3}
                    strokeDasharray="9 9"
                    strokeLinecap="round"
                  />
                )
              ))}
              {[...firstSeen].map(([slug, n]) => {
                const p = pos.get(slug)!;
                const isLast = slug === last.slug;
                return (
                  <g key={slug}>
                    {isLast && <circle cx={p.x} cy={p.y} r={20} fill="var(--accent)" opacity={0.18} />}
                    <circle cx={p.x} cy={p.y} r={isLast ? 11 : 8} fill={isLast ? "var(--accent)" : "var(--ink)"} stroke="var(--paper)" strokeWidth={3} />
                    <text
                      className="mp-label"
                      x={p.x + Math.cos(p.angle) * 18}
                      y={p.y + Math.sin(p.angle) * 18 + 6}
                      textAnchor={Math.cos(p.angle) > 0.3 ? "start" : Math.cos(p.angle) < -0.3 ? "end" : "middle"}
                      fontSize={18}
                      fontWeight={500}
                      fill="var(--ink)"
                      stroke="var(--paper)"
                      strokeWidth={6}
                      paintOrder="stroke"
                    >
                      {n}. {bySlug.get(slug)!.shortTitle}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
          <p className="meta mt-3 flex flex-wrap gap-x-5 gap-y-1 text-ink-3">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="h-[3px] w-6 bg-accent" /> followed a connection
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="h-0 w-6 border-t-[3px] border-dashed border-accent" /> jumped by chance
            </span>
          </p>
        </div>

        <ol className="lg:col-span-5">
          {steps.map((s, i) => (
            <li key={i}>
              {i > 0 && (
                <p className="meta flex items-center gap-2 py-1.5 pl-9 text-accent">
                  <span aria-hidden="true" className={`h-4 ${s.via ? "w-px bg-accent" : "w-0 border-l border-dashed border-accent"}`} />
                  {s.via?.toLowerCase() ?? "by chance"}
                </p>
              )}
              <Link href={`/topics/${s.slug}`} className="group flex items-baseline gap-4 border-t-[0.5px] border-rule py-2.5">
                <span className="meta w-5 shrink-0 text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[1.125rem] font-medium leading-snug tracking-[-0.01em] transition-colors group-hover:text-accent">{s.node.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-12 border-t-[0.5px] border-rule pt-5">
        {confirmClear ? (
          <p className="flex flex-wrap items-center gap-3 text-[14px] text-ink-2">
            Start a new fall from the top?
            <button type="button" onClick={() => { clearTrail(); setConfirmClear(false); }} className="press border-[0.5px] border-rule px-4 py-2 text-[14px] bloom">
              Yes, clear it
            </button>
            <button type="button" onClick={() => setConfirmClear(false)} className="meta px-2 py-2 text-ink-3 hover:text-accent">
              Keep it
            </button>
          </p>
        ) : (
          <button type="button" onClick={() => setConfirmClear(true)} className="meta py-2 text-ink-3 hover:text-accent">
            Clear and start again
          </button>
        )}
      </div>
    </section>
  );
}
