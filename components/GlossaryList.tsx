"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { GlossaryTerm } from "@/content/types";
import { IconArrowRight, IconArrowUpRight, IconClose, IconSearch } from "./icons";
import { RichText } from "./RichText";

export type GlossaryEntry = GlossaryTerm & { topicTitle?: string; seeTerms: { slug: string; term: string }[] };

const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "#"];
const letterOf = (term: string) => {
  const c = term[0]?.toUpperCase() ?? "#";
  return c >= "A" && c <= "Z" ? c : "#";
};
const anchor = (L: string) => `letter-${L === "#" ? "0" : L.toLowerCase()}`;
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, "$1");

export function GlossaryList({ entries }: { entries: GlossaryEntry[] }) {
  const id = useId();
  const [q, setQ] = useState("");
  const bar = useRef<HTMLDivElement>(null);
  const typed = useRef(false);
  const filter = (v: string) => {
    typed.current = true;
    setQ(v);
  };
  // Filtering from far down the page: once the list has changed, bring the results up under the bar.
  useLayoutEffect(() => {
    if (!typed.current || !bar.current) return;
    typed.current = false;
    // The bar itself may be stuck, so measure from its wrapper ; 64px is the header.
    const top = bar.current.getBoundingClientRect().top + window.scrollY - 64;
    if (window.scrollY > top + 1) window.scrollTo({ top });
  }, [q]);

  // Which letter you're reading: the last section whose top has passed under the bar.
  // Jumps land under the bar: the page's scroll-padding-top (5rem, for the header) plus each section's
  // scroll margin (the bar's height, from md up, when it sticks).
  const [current, setCurrent] = useState<string | null>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [marker, setMarker] = useState<{ left: number; width: number } | null>(null);
  const filtering = q.trim().length > 0;

  useEffect(() => {
    if (filtering) {
      setCurrent(null);
      return;
    }
    // Cheap enough to run on every scroll event: a couple of dozen reads, no writes.
    const measure = () => {
      // 48px of slack: a jump lands a section just under the bar (or the header, on phones), so it counts at once.
      // Measured from where the bar sits once stuck, so nothing lights up until you're into the list.
      const bar = sticky.current;
      const line = bar ? parseFloat(getComputedStyle(bar).top) + bar.offsetHeight + 48 : 112;
      let now: string | null = null;
      for (const el of document.querySelectorAll<HTMLElement>("[data-letter]")) {
        if (el.getBoundingClientRect().top <= line) now = el.dataset.letter!;
        else break;
      }
      setCurrent(now);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [filtering]);

  // Slide the marker under the current letter; on phones, keep that letter in view in the scrolling row.
  useLayoutEffect(() => {
    const row = nav.current;
    const el = current ? row?.querySelector<HTMLElement>(`[data-key="${current}"]`) : null;
    if (!row || !el) return setMarker(null);
    setMarker({ left: el.offsetLeft, width: el.offsetWidth });
    if (row.scrollWidth > row.clientWidth) {
      const target = el.offsetLeft - row.clientWidth / 2 + el.offsetWidth / 2;
      row.scrollTo({ left: target, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }, [current]);

  const haystacks = useMemo(
    () => new Map(entries.map((e) => [e.slug, { name: fold([e.term, ...(e.aka ?? [])].join(" ")), body: fold(e.definition) }])),
    [entries],
  );
  const words = fold(q).split(/\s+/).filter(Boolean);
  const shown = entries.filter((e) => {
    if (!words.length) return true;
    const h = haystacks.get(e.slug)!;
    return words.every((w) => h.name.includes(w) || h.body.includes(w));
  });
  // Name matches first while filtering, so "fee" puts Fee rate above terms that only mention fees.
  if (words.length) {
    const named = (e: GlossaryEntry) => words.every((w) => haystacks.get(e.slug)!.name.includes(w));
    shown.sort((a, b) => Number(named(b)) - Number(named(a)));
  }

  const groups = new Map<string, GlossaryEntry[]>();
  if (!words.length) for (const e of shown) groups.set(letterOf(e.term), [...(groups.get(letterOf(e.term)) ?? []), e]);
  const present = new Set(shown.map((e) => letterOf(e.term)));

  /** A "see also" target may be filtered out: clear the filter first, then jump. */
  const jump = (slug: string) => (ev: React.MouseEvent) => {
    if (!words.length) return;
    ev.preventDefault();
    setQ("");
    setTimeout(() => (location.hash = slug), 0);
  };

  return (
    <div ref={bar} className="settle-3 min-h-[60dvh]">
      {/* Sticky everywhere. On phones its top is pulled up so the filter row tucks behind the header and only the letters stay. */}
      <div ref={sticky} className="sticky top-[var(--gloss-top)] z-30 border-y border-rule bg-paper [--gloss-top:10px] md:[--gloss-top:4rem]">
        <div className="flex">
        <div className="relative flex-1">
          <label htmlFor={`${id}-q`} className="sr-only">Filter the glossary</label>
          <IconSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3 md:left-8" />
          <input
            id={`${id}-q`}
            type="search"
            value={q}
            onChange={(e) => filter(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && filter("")}
            placeholder="Filter terms"
            autoComplete="off"
            spellCheck={false}
            className="block h-[52px] w-full bg-transparent pl-11 pr-12 text-[16px] text-ink outline-none placeholder:text-ink-3 focus-visible:outline-2 focus-visible:-outline-offset-2 md:pl-[3.75rem] focus-visible:outline-accent [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Clear the filter"
              className="press absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center text-ink-3 hover:text-ink"
            >
              <IconClose />
            </button>
          )}
        </div>
        <p className="meta grid shrink-0 place-items-center border-l border-rule px-4 text-ink-3 md:px-8" aria-live="polite">
          {words.length ? `${shown.length} of ${entries.length}` : `${entries.length} terms`}
        </p>
        </div>
        <nav ref={nav} aria-label="Jump to letter" className="no-scrollbar relative flex overflow-x-auto border-t border-rule md:overflow-visible [&>:nth-child(2)]:border-l-0">
          {/* The marker: slides to the letter you're reading. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-accent transition-[transform,width,opacity] duration-300 ease-[var(--ease-out)] motion-reduce:transition-none"
            style={{ width: marker?.width ?? 0, transform: `translateX(${marker?.left ?? 0}px)`, opacity: marker ? 1 : 0 }}
          />
          {LETTERS.map((L) =>
            present.has(L) && !words.length ? (
              <a
                key={L}
                data-key={L}
                href={`#${anchor(L)}`}
                aria-current={current === L ? "location" : undefined}
                className={`press grid h-10 min-w-10 shrink-0 place-items-center border-l border-rule font-sans tabular-nums text-[13px] transition-colors duration-200 hover:bg-paper-2 hover:text-accent md:min-w-0 md:flex-1 ${
                  current === L ? "font-semibold text-accent" : "text-ink"
                }`}
              >
                {L}
              </a>
            ) : (
              <span key={L} aria-hidden="true" className="grid h-10 min-w-10 shrink-0 place-items-center border-l border-rule font-sans tabular-nums text-[13px] text-ink-3/50 md:min-w-0 md:flex-1">
                {L}
              </span>
            ),
          )}
        </nav>
      </div>

      {words.length > 0 ? (
        shown.length ? (
          <ul className="border-b border-rule">{shown.map((e) => <Entry key={e.slug} e={e} jump={jump} />)}</ul>
        ) : (
          <p className="max-w-[56ch] px-4 py-10 md:px-8 text-[16px] leading-relaxed text-ink-2">
            No term matches “{q.trim()}”. Try a shorter word, or browse{" "}
            <Link href="/topics" className="topic-link">the index</Link>.
          </p>
        )
      ) : (
        <div>
          {[...groups].map(([L, list]) => (
            <section
              key={L}
              id={anchor(L)}
              data-letter={L}
              aria-labelledby={`${id}-${L}`}
              className="grid scroll-mt-[24px] border-t border-rule first:border-t-0 md:scroll-mt-[79px] md:grid-cols-12"
            >
              <h2
                id={`${id}-${L}`}
                className={`display self-start px-4 pt-8 text-[2.75rem] leading-none transition-colors duration-300 md:sticky md:top-[10rem] md:col-span-2 md:px-8 md:py-6 md:text-[3.5rem] ${
                  current === L ? "text-accent" : ""
                }`}
              >
                {L}
              </h2>
              <ul className="md:col-span-10 md:border-l md:border-rule">{list.map((e) => <Entry key={e.slug} e={e} jump={jump} />)}</ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function Entry({ e, jump }: { e: GlossaryEntry; jump: (slug: string) => (ev: React.MouseEvent) => void }) {
  return (
    <li id={e.slug} className="gloss-entry grid scroll-mt-[24px] border-t border-rule first:border-t-0 md:scroll-mt-[79px] md:grid-cols-[13rem_minmax(0,1fr)] lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="px-4 pt-6 md:px-6 md:pb-6 lg:px-8">
        <h3 className="text-[1.25rem] font-semibold leading-snug tracking-[-0.02em]">
          <a href={`#${e.slug}`} className="gloss-name hover:text-accent">{e.term}</a>
        </h3>
        {e.aka?.length ? <p className="meta mt-1 text-ink-3">Also {e.aka.join(", ")}</p> : null}
      </div>
      <div className="px-4 pb-6 pt-2 md:border-l md:border-rule md:px-6 md:pt-6 lg:px-8">
        <p className="max-w-[62ch] text-[16px] leading-relaxed text-ink-2">
          <RichText text={e.definition} />
        </p>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-[14px]">
          {e.topic && e.topicTitle && (
            <Link href={`/topics/${e.topic}`} className="group inline-flex items-baseline gap-1.5 font-medium text-ink hover:text-accent">
              Read: {e.topicTitle} <IconArrowRight className="arrow" />
            </Link>
          )}
          {e.seeTerms.length > 0 && (
            <span className="text-ink-2">
              <span className="meta mr-2 text-ink-3">See</span>
              {e.seeTerms.map((s, i) => (
                <span key={s.slug}>
                  {i > 0 && ", "}
                  <a href={`#${s.slug}`} onClick={jump(s.slug)} className="topic-link">{s.term}</a>
                </span>
              ))}
            </span>
          )}
          <a href={e.source.url} target="_blank" rel="noreferrer" className="inline-flex items-baseline gap-1 text-ink-3 hover:text-accent">
            <span className="meta">Source</span> {e.source.publisher} <IconArrowUpRight />
          </a>
        </div>
      </div>
    </li>
  );
}
