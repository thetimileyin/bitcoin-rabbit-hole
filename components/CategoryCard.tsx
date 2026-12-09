"use client";

import Link from "next/link";
import { useState } from "react";
import { IconArrowRight } from "@/components/icons";

export interface CategoryCardData {
  id: string;
  name: string;
  glyph: string;
  description: string;
  topics: { slug: string; title: string; external: number }[];
  /** Connections between topics inside this category, by index into `topics`. */
  links: [number, number][];
}

/**
 * A category as a card. At rest it shows what the category is about and a tiny map
 * of its topics (short stubs point to connections that leave the category).
 * On hover or keyboard focus the description gives way to the topic list, and
 * pointing at a topic lights up its dot. Touch screens show the list, except
 * on phones, where the card stays compact and opens the category in the index.
 */
export function CategoryCard({ data, wide = false }: { data: CategoryCardData; wide?: boolean }) {
  const [active, setActive] = useState<string | null>(null);
  const n = data.topics.length;
  const R = n <= 2 ? 16 : 30;
  const pts = data.topics.map((t, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + (n === 2 ? Math.PI / 2 : 0);
    return { ...t, a, x: Math.cos(a) * R, y: Math.sin(a) * R };
  });

  return (
    <article
      className="cat-card group/card relative flex h-full flex-col border-[0.5px] border-rule bg-paper p-5 md:p-6"
      onPointerLeave={() => setActive(null)}
    >
      {/* Top row: symbol and count on the left, the category's own mini map on the right. */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <span aria-hidden="true" className="cc-glyph font-sans tabular-nums text-[1.75rem] leading-none text-ink-3">
            {data.glyph}
          </span>
          <span className="meta text-ink-3">{n} topics</span>
        </div>
        <svg viewBox="-56 -56 112 112" className={`cc-map shrink-0 ${wide ? "h-28 w-28" : "h-20 w-20"}`} aria-hidden="true">
          <circle r={R} fill="none" stroke="var(--rule)" strokeDasharray="2 4" />
          {pts.map((p) =>
            p.external > 0 ? (
              <line
                key={`s-${p.slug}`}
                className="cc-stub"
                x1={p.x}
                y1={p.y}
                x2={p.x + Math.cos(p.a) * (10 + Math.min(p.external, 5) * 3)}
                y2={p.y + Math.sin(p.a) * (10 + Math.min(p.external, 5) * 3)}
                stroke="var(--ink)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            ) : null,
          )}
          {data.links.map(([a, b]) => (
            <line key={`l-${a}-${b}`} className="cc-link" x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y} stroke="var(--ink)" strokeWidth="1.5" />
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
      </div>

      {/* Name: a stretched link, so the whole card opens the category in the index. */}
      <h3 className={`mt-auto pt-6 font-semibold sm:pt-10 tracking-[-0.025em] ${wide ? "text-[2.25rem] md:text-[2.75rem]" : "text-[1.5rem]"} leading-[1.05]`}>
        <Link href={`/topics#${data.id}`} className="cc-name outline-none after:absolute after:inset-0 after:content-['']">
          {data.name}
        </Link>
      </h3>

      {/* The swap: description and topic list share one grid cell, so the card never changes height. */}
      <div className="cc-swap mt-3 grid">
        <div className="cc-desc">
          <p className={`text-ink-2 ${wide ? "max-w-[42ch] text-[16px]" : "text-[14px]"} leading-relaxed`}>{data.description}</p>
          <p className="cc-hint meta mt-4 text-ink-3" aria-hidden="true">
            Explore {n} topics <IconArrowRight />
          </p>
        </div>
        <ul className="cc-list relative z-10 mt-5" aria-label={`${data.name} topics`}>
          {data.topics.map((t, i) => (
            <li key={t.slug} style={{ ["--i" as string]: i }}>
              <Link
                href={`/topics/${t.slug}`}
                onPointerEnter={() => setActive(t.slug)}
                onFocus={() => setActive(t.slug)}
                onBlur={() => setActive(null)}
                className="group/row flex items-baseline justify-between gap-3 border-t-[0.5px] border-rule py-2.5 text-[14px] leading-snug transition-colors hover:text-accent focus-visible:text-accent"
              >
                <span>{t.title}</span>
                <IconArrowRight className="text-ink-3 transition-transform duration-200 group-hover/row:translate-x-1 group-hover/row:text-accent" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
