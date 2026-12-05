"use client";

import { IconArrowRight } from "@/components/icons";

import Link from "next/link";
import { Fragment, useRef, useState, type KeyboardEvent } from "react";

export interface CategoryData {
  id: string;
  name: string;
  phrase: string;
  glyph: string;
  description: string;
  topics: { slug: string; title: string; external: number }[];
  /** Connections between topics inside this category, by index into `topics`. */
  links: [number, number][];
}

/**
 * "Ways in" as a single card. The sentence on the left is the control: hover, tap
 * or arrow through a category word, and the right half shows that category:
 * its mini map, what it covers and its topics.
 */
export function CategoryExplorer({ id, categories }: { id: string; categories: CategoryData[] }) {
  const [active, setActive] = useState(0);
  const [dot, setDot] = useState<string | null>(null);
  const hoverTimer = useRef<number | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const cat = categories[active];

  // A short hover intent, so sweeping the pointer across the sentence doesn't flicker the panel.
  const hoverSelect = (i: number) => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setActive(i), 90);
  };
  const cancelHover = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = categories.length;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className="grid overflow-hidden border border-ink bg-paper lg:grid-cols-12">
      {/* The sentence: the control */}
      <div className="p-6 md:p-10 lg:col-span-7">
        <h2 id={id} className="display text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08]">
          <span className="text-ink-3">Fall into </span>
          {categories.map((c, i) => {
            const on = i === active;
            return (
              <Fragment key={c.id}>
                {/* Word and its punctuation stay together, so lines only break after a comma. */}
                <span className="whitespace-nowrap">
                  <button
                    ref={(el) => {
                      buttons.current[i] = el;
                    }}
                    type="button"
                    aria-pressed={on}
                    aria-controls={`${id}-panel`}
                    onPointerEnter={(e) => e.pointerType === "mouse" && hoverSelect(i)}
                    onPointerLeave={cancelHover}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => onKey(e, i)}
                    className={`relative inline cursor-pointer rounded-none text-left tracking-[inherit] underline decoration-[3px] underline-offset-[0.14em] outline-none transition-[color,text-decoration-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                      on ? "text-accent decoration-accent" : "text-ink decoration-transparent hover:decoration-rule"
                    }`}
                  >
                    {c.phrase}
                    <sup aria-hidden="true" className="meta ml-0.5 align-super text-[0.28em] font-normal tracking-normal text-ink-3">{c.topics.length}</sup>
                    <span className="sr-only"> ({c.topics.length} topics)</span>
                  </button>
                  <span className="text-ink-3">{i < categories.length - 2 ? "," : i === categories.length - 1 ? "." : ""}</span>
                </span>
                {i === categories.length - 2 ? <span className="text-ink-3"> or </span> : i < categories.length - 1 ? " " : null}
              </Fragment>
            );
          })}
        </h2>
        <p className="meta mt-8 text-ink-3">
          <span className="hidden md:inline">Hover or use the arrow keys</span>
          <span className="md:hidden">Tap a word</span> to look inside.
        </p>
      </div>

      {/* The panel: what's inside the chosen way in */}
      <div
        id={`${id}-panel`}
        role="region"
        aria-label={`${cat.name}: ${cat.topics.length} topics`}
        className="border-t border-ink bg-paper-2 lg:col-span-5 lg:border-l lg:border-t-0"
        onPointerLeave={() => setDot(null)}
      >
        <div key={cat.id} className="explorer-panel flex h-full flex-col p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="flex items-baseline gap-3">
                <span aria-hidden="true" className="font-mono text-[1.75rem] leading-none text-accent">{cat.glyph}</span>
                <span className="meta text-ink-3">{cat.topics.length} topics</span>
              </p>
              <h3 className="mt-4 text-[1.75rem] font-semibold leading-tight tracking-[-0.025em]">{cat.name}</h3>
            </div>
            <MiniMap cat={cat} active={dot} />
          </div>
          <p className="mt-3 max-w-[42ch] text-[15px] leading-relaxed text-ink-2">{cat.description}</p>

          <ul className="mt-6 border-t border-rule">
            {cat.topics.map((t, i) => (
              <li key={t.slug} className="explorer-row border-b border-rule" style={{ ["--i" as string]: i }}>
                <Link
                  href={`/topics/${t.slug}`}
                  onPointerEnter={() => setDot(t.slug)}
                  onFocus={() => setDot(t.slug)}
                  onBlur={() => setDot(null)}
                  className="group flex min-h-11 items-baseline justify-between gap-3 py-2.5 text-[15px] leading-snug transition-colors hover:text-accent focus-visible:text-accent"
                >
                  <span>{t.title}</span>
                  <IconArrowRight className="text-ink-3 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-accent" />
                </Link>
              </li>
            ))}
          </ul>

          <Link href={`/topics#${cat.id}`} className="group meta mt-auto inline-flex items-center gap-2 pt-6 text-ink hover:text-accent">
            {cat.name} in the index <IconArrowRight className="arrow" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/** The category's topics as a tiny map; stubs point to connections that leave it. */
function MiniMap({ cat, active }: { cat: CategoryData; active: string | null }) {
  const n = cat.topics.length;
  const R = n <= 2 ? 18 : 32;
  const pts = cat.topics.map((t, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + (n === 2 ? Math.PI / 2 : 0);
    return { ...t, a, x: Math.cos(a) * R, y: Math.sin(a) * R };
  });
  return (
    <svg viewBox="-58 -58 116 116" className="h-28 w-28 shrink-0" aria-hidden="true">
      <circle r={R} fill="none" stroke="var(--rule)" strokeDasharray="2 4" />
      {pts.map((p) =>
        p.external > 0 ? (
          <line
            key={`s-${p.slug}`}
            x1={p.x}
            y1={p.y}
            x2={p.x + Math.cos(p.a) * (10 + Math.min(p.external, 5) * 3)}
            y2={p.y + Math.sin(p.a) * (10 + Math.min(p.external, 5) * 3)}
            stroke="var(--ink)"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        ) : null,
      )}
      {cat.links.map(([a, b]) => (
        <line key={`l-${a}-${b}`} x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y} stroke="var(--ink)" strokeOpacity="0.8" strokeWidth="1.5" />
      ))}
      {pts.map((p) => {
        const on = active === p.slug;
        return (
          <circle
            key={p.slug}
            cx={p.x}
            cy={p.y}
            r={on ? 8 : 5}
            fill={on ? "var(--accent)" : "var(--ink)"}
            opacity={active && !on ? 0.3 : 1}
            style={{ transition: "r 200ms var(--ease-out), opacity 200ms var(--ease-out), fill 200ms" }}
          />
        );
      })}
    </svg>
  );
}
