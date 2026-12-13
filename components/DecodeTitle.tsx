"use client";

import { useSearchParams } from "next/navigation";
import { Fragment, useLayoutEffect, useRef, useState } from "react";

/** Hexadecimal, like a hash: close to the width of ordinary lower-case letters. */
const GLYPHS = "0123456789abcdef";
const NOISE = 300;
const DECODE = 900;
const REVEAL = 650;

/** The rest of the topic is held back while the title decodes (see globals.css), then released. */
function holdPage() {
  const root = document.documentElement;
  root.removeAttribute("data-revealing");
  root.setAttribute("data-decoding", "");
}
function releasePage() {
  const root = document.documentElement;
  if (!root.hasAttribute("data-decoding")) return;
  root.setAttribute("data-revealing", "");
  root.removeAttribute("data-decoding");
  window.setTimeout(() => root.removeAttribute("data-revealing"), REVEAL);
}

/**
 * A topic title that, when you arrive via "Fall in", starts as
 * scrambled hash characters and decodes left to right, without moving a line.
 * Any other arrival, or reduced motion, shows the title as plain text.
 */
export function DecodeTitle({ title, className }: { title: string; className?: string }) {
  const params = useSearchParams();
  const random = params.get("via") === "random";
  const [glyphs, setGlyphs] = useState<(string | null)[] | null>(null);
  const raf = useRef<number | null>(null);

  // Before first paint, so the plain title never flashes ahead of the scramble.
  useLayoutEffect(() => {
    if (!random || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chars = [...title];
    const lockAt = chars.map((_, i) => NOISE + (i / chars.length) * DECODE * 0.85 + Math.random() * DECODE * 0.15);
    const scramble = (t: number) =>
      chars.map((ch, i) => (ch === " " || t >= lockAt[i] ? null : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]));
    setGlyphs(scramble(0));
    holdPage();
    let start: number | null = null;
    let lastSwap = 0;
    const frame = (now: number) => {
      if (start === null) start = now;
      const t = now - start;
      if (t >= NOISE + DECODE) {
        setGlyphs(null);
        releasePage();
        return;
      }
      if (now - lastSwap > 45) {
        lastSwap = now;
        setGlyphs(scramble(t));
      }
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
    // If frames stall (a throttled or background tab), the real title still arrives on time.
    const done = window.setTimeout(() => {
      if (raf.current) cancelAnimationFrame(raf.current);
      setGlyphs(null);
      releasePage();
    }, NOISE + DECODE + 150);
    return () => {
      window.clearTimeout(done);
      if (raf.current) cancelAnimationFrame(raf.current);
      setGlyphs(null);
      // Leaving mid-decode must never strand the next page hidden.
      document.documentElement.removeAttribute("data-decoding");
      document.documentElement.removeAttribute("data-revealing");
    };
  }, [random, title]);

  if (!glyphs) return <span className={random ? undefined : className}>{title}</span>;

  // Word by word: each word keeps the box of the real word, and its scramble is
  // clipped to that box, so lines break exactly where the real title's do.
  let at = 0;
  const words = title.split(" ").map((word) => {
    const from = at;
    at += [...word].length + 1;
    return { word, from };
  });

  return (
    <span>
      <span className="sr-only">{title}</span>
      <span aria-hidden="true">
        {words.map(({ word, from }, w) => (
          <Fragment key={w}>
            {w > 0 && " "}
            <span className="relative inline-block">
              <span className="invisible">{word}</span>
              <span className="absolute inset-0 overflow-x-clip whitespace-nowrap">
                {[...word].map((ch, i) => {
                  const g = glyphs[from + i];
                  return (
                    <span key={i} className={g ? "text-accent" : undefined}>
                      {g ?? ch}
                    </span>
                  );
                })}
              </span>
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
