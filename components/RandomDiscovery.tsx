"use client";

import { IconArrowRight } from "@/components/icons";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { pickRandom, readTrail } from "@/lib/trail";

/** Hash-like characters for the scramble: hexadecimal plus a few of the site's glyphs. */
const GLYPHS = "0123456789abcdef#%§{}₿";

interface T {
  slug: string;
  title: string;
}

/**
 * "Take me somewhere": a short moment of anticipation, then a destination.
 * The title arrives as scrambled hash characters that decode, left to right,
 * into the topic you landed on. Under reduced motion it appears straight away.
 */
export function RandomDiscovery({ topics }: { topics: T[] }) {
  const router = useRouter();
  const [shown, setShown] = useState<{ ch: string; locked: boolean }[]>([]);
  const [target, setTarget] = useState<T | null>(null);
  const [phase, setPhase] = useState<"spinning" | "landed" | "empty">("spinning");
  const timers = useRef<number[]>([]);
  const raf = useRef<number | null>(null);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
  };

  const spin = useCallback(() => {
    clearTimers();
    const trail = readTrail();
    const slug = pickRandom(
      topics.map((t) => t.slug),
      trail,
      trail[trail.length - 1],
    );
    if (!slug) {
      setPhase("empty");
      return;
    }
    const dest = topics.find((t) => t.slug === slug)!;
    setTarget(dest);
    setPhase("spinning");
    router.prefetch(`/topics/${dest.slug}`);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const go = () => router.replace(`/topics/${dest.slug}?via=random`);

    if (reduce) {
      setShown([...dest.title].map((ch) => ({ ch, locked: true })));
      setPhase("landed");
      timers.current.push(window.setTimeout(go, 900));
      return;
    }

    // Scramble, then decode. Phase 1 (NOISE ms): every character is a random hash glyph.
    // Phase 2 (DECODE ms): characters lock into the real title from left to right,
    // each with a small random delay so it reads as decoding rather than wiping.
    const NOISE = 650;
    const DECODE = 1100;
    const chars = [...dest.title];
    const lockAt = chars.map((_, i) => NOISE + (i / chars.length) * DECODE * 0.85 + Math.random() * DECODE * 0.15);
    // The clock starts on the first painted frame, not on click, so a delayed first
    // frame (busy page, background tab) never skips the effect.
    let start: number | null = null;
    let lastSwap = 0;
    const frame = (now: number) => {
      if (start === null) start = now;
      const t = now - start;
      if (now - lastSwap > 45 || t >= NOISE + DECODE) {
        lastSwap = now;
        setShown(
          chars.map((ch, i) =>
            ch === " " || t >= lockAt[i]
              ? { ch, locked: t >= lockAt[i] }
              : { ch: GLYPHS[Math.floor(Math.random() * GLYPHS.length)], locked: false },
          ),
        );
      }
      if (t < NOISE + DECODE) {
        raf.current = requestAnimationFrame(frame);
      } else {
        setShown(chars.map((ch) => ({ ch, locked: true })));
        setPhase("landed");
        timers.current.push(window.setTimeout(go, 850));
      }
    };
    raf.current = requestAnimationFrame(frame);
  }, [router, topics]);

  useEffect(() => {
    spin();
    return clearTimers;
  }, [spin]);

  if (phase === "empty") {
    return (
      <section className="mx-auto grid min-h-[70dvh] max-w-[1400px] place-items-center px-4 text-center">
        <div>
          <h1 className="display text-5xl">Nowhere to fall, yet.</h1>
          <p className="mx-auto mt-4 max-w-[40ch] text-ink-2">
            There are no published topics to choose from right now. Please check back soon.
          </p>
          <Link href="/" className="press mt-8 inline-block border-[0.5px] border-rule px-5 py-3 bloom">
            Back to the start
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-[1400px] flex-col justify-center px-4 py-16 md:px-8"
      aria-live="polite"
    >
      <p className="kicker text-ink-3">{phase === "landed" ? "Landing in" : "Falling…"}</p>
      <h1
        className="display mt-6 min-h-[2.1em] max-w-[16ch] text-[clamp(2.5rem,6.5vw,5.5rem)] text-ink"
      >
        <span className="sr-only">{phase === "landed" && target ? `Taking you to ${target.title}` : "Choosing a topic"}</span>
        <span aria-hidden="true">
          {shown.length
            ? shown.map((c, i) => (
                <span key={i} className={c.locked ? "" : "text-accent"}>
                  {c.ch}
                </span>
              ))
            : "\u00a0"}
        </span>
      </h1>
      <div aria-hidden="true" className="mt-8 h-[0.5px] w-full max-w-xl overflow-hidden bg-rule">
        <div
          className={`h-full bg-accent transition-transform ease-[var(--ease-out)] ${phase === "landed" ? "duration-[850ms]" : "duration-[1200ms]"}`}
          style={{ transform: `scaleX(${phase === "landed" ? 1 : 0.6})`, transformOrigin: "left" }}
        />
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        {target && (
          <Link href={`/topics/${target.slug}?via=random`} replace className="press group bg-ink px-5 py-3 text-[15px] text-paper bloom">
            Go now <IconArrowRight className="arrow" />
          </Link>
        )}
        <button type="button" onClick={spin} className="press border-[0.5px] border-rule px-5 py-3 text-[15px] bloom">
          Somewhere else
        </button>
      </div>
    </section>
  );
}
