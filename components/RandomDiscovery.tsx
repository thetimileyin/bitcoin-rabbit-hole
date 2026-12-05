"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { pickRandom, readTrail } from "@/lib/trail";

interface T {
  slug: string;
  title: string;
}

/**
 * "Take me somewhere": a short moment of anticipation, then a destination.
 * Titles flick past like a departure board, slowing until one sticks.
 * Under reduced motion, the destination is shown straight away.
 */
export function RandomDiscovery({ topics }: { topics: T[] }) {
  const router = useRouter();
  const [shown, setShown] = useState<string>("");
  const [target, setTarget] = useState<T | null>(null);
  const [phase, setPhase] = useState<"spinning" | "landed" | "empty">("spinning");
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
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
      setShown(dest.title);
      setPhase("landed");
      timers.current.push(window.setTimeout(go, 900));
      return;
    }

    // Decelerating flicker: 14 frames, each a little slower than the last.
    let t = 0;
    const frames = 14;
    for (let i = 0; i < frames; i++) {
      t += 45 + i * i * 1.6;
      const title = topics[Math.floor(Math.random() * topics.length)].title;
      timers.current.push(window.setTimeout(() => setShown(title), t));
    }
    timers.current.push(
      window.setTimeout(() => {
        setShown(dest.title);
        setPhase("landed");
      }, t + 140),
    );
    timers.current.push(window.setTimeout(go, t + 140 + 850));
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
          <Link href="/" className="press mt-8 inline-block border border-ink px-5 py-3">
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
        className={`display mt-6 min-h-[2.1em] max-w-[16ch] text-[clamp(2.75rem,8vw,7rem)] transition-colors duration-300 ${
          phase === "landed" ? "text-ink" : "text-ink-3"
        }`}
      >
        <span className="sr-only">{phase === "landed" && target ? `Taking you to ${target.title}` : "Choosing a topic"}</span>
        <span aria-hidden="true">{shown || " "}</span>
      </h1>
      <div aria-hidden="true" className="mt-8 h-px w-full max-w-xl overflow-hidden bg-rule">
        <div
          className={`h-full bg-accent transition-transform ease-[var(--ease-out)] ${phase === "landed" ? "duration-[850ms]" : "duration-[1200ms]"}`}
          style={{ transform: `scaleX(${phase === "landed" ? 1 : 0.6})`, transformOrigin: "left" }}
        />
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        {target && (
          <Link href={`/topics/${target.slug}?via=random`} replace className="press group bg-ink px-5 py-3 text-[15px] text-paper hover:bg-accent hover:text-on-accent">
            Go now <span aria-hidden="true" className="arrow">→</span>
          </Link>
        )}
        <button type="button" onClick={spin} className="press border border-ink px-5 py-3 text-[15px] hover:bg-paper-3">
          Somewhere else
        </button>
      </div>
    </section>
  );
}
