"use client";

import { useEffect, useRef, useState } from "react";
import { IconArrowUpRight } from "@/components/icons";
import type { Pulse } from "@/app/api/pulse/route";

const POLL = 30_000;

function ago(ms: number) {
  const m = Math.max(0, Math.round(ms / 60_000));
  if (m < 1) return "less than a minute ago";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min ago`;
}
const leadingZeros = (hash: string) => hash.match(/^0*/)![0].length;

/**
 * The real network, right now: the latest block and how hard it was to find,
 * the rhythm of recent blocks, and the next difficulty adjustment.
 * Polls this site's own /api/pulse, which caches the upstream data for 30 seconds.
 */
export function LivePulse({ compact = false }: { compact?: boolean }) {
  const [data, setData] = useState<Pulse | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(0);
  const [fresh, setFresh] = useState(false);
  const lastHeight = useRef<number | null>(null);

  useEffect(() => {
    let alive = true;
    let freshTimer: ReturnType<typeof setTimeout>;
    async function load() {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/pulse");
        if (!res.ok) throw new Error();
        const d: Pulse = await res.json();
        if (!alive) return;
        const h = d.blocks[0]?.height;
        if (lastHeight.current !== null && h > lastHeight.current) {
          setFresh(true);
          clearTimeout(freshTimer);
          freshTimer = setTimeout(() => setFresh(false), 6000);
        }
        lastHeight.current = h;
        setData(d);
        setFailed(false);
        setNow(Date.now());
      } catch {
        if (alive) setFailed(true);
      }
    }
    load();
    const poll = setInterval(load, POLL);
    const tick = setInterval(() => setNow(Date.now()), 15_000);
    const onVisible = () => !document.hidden && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      clearInterval(poll);
      clearInterval(tick);
      clearTimeout(freshTimer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  if (failed && !data) {
    return <p className="text-[15px] text-ink-2">The live network feed can't be reached right now. It will try again in 30 seconds.</p>;
  }
  if (!data || !now) {
    return (
      <div aria-busy="true" className="space-y-3">
        <div className="h-10 w-2/3 animate-pulse bg-paper-2" />
        <div className="h-5 w-full animate-pulse bg-paper-2" />
        <div className="h-16 w-full animate-pulse bg-paper-2" />
      </div>
    );
  }

  const [tip] = data.blocks;
  const zeros = leadingZeros(tip.hash);
  const order = Math.round(zeros * Math.log10(16));
  const blocks = [...data.blocks].reverse(); // oldest first
  const t0 = blocks[0].time;
  const span = Math.max(now - t0, 1);
  const gaps = blocks.slice(1).map((b, i) => (b.time - blocks[i].time) / 60_000);
  const avg = gaps.reduce((s, g) => s + g, 0) / Math.max(gaps.length, 1);
  const r = data.retarget;
  const etaDays = Math.max(0, (r.eta - now) / 86_400_000);

  return (
    <div>
      {/* The latest block */}
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="relative flex h-3 w-3 shrink-0 self-center" aria-hidden="true">
          <span className={`live-ping absolute inset-0 rounded-full bg-accent ${fresh ? "is-fresh" : ""}`} />
          <span className="relative h-3 w-3 rounded-full bg-accent" />
        </span>
        <p className={`font-semibold tracking-[-0.02em] ${compact ? "text-[1.5rem]" : "text-[clamp(1.75rem,4vw,2.75rem)]"} leading-none`}>
          Block <span className="font-sans tabular-nums">{tip.height.toLocaleString("en-US")}</span>
        </p>
        <p className="text-[15px] text-ink-2" aria-live="polite">
          {fresh ? "Just found." : `Found ${ago(now - tip.time)}`} · {tip.txs.toLocaleString("en-US")} transactions
        </p>
      </div>

      {/* Its hash: the proof of work, visible as leading zeros */}
      <p className="mt-5 break-all font-sans tabular-nums text-[12px] leading-relaxed sm:text-[13px]">
        <span className="text-accent">{tip.hash.slice(0, zeros)}</span>
        <span className="text-ink-3">{tip.hash.slice(zeros)}</span>
      </p>
      <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
        <span className="font-medium text-ink">{zeros} leading zeros.</span> Finding a hash like that takes around 10
        <sup>{order}</sup> guesses on average.{compact ? " The demonstration above needed one to four zeros." : ""}
      </p>

      {/* Rhythm: when recent blocks arrived */}
      <div className="mt-6" role="img" aria-label={`The last ${blocks.length} blocks arrived on average ${avg.toFixed(1)} minutes apart.`}>
        <div className="relative h-12 border-b-[0.5px] border-rule">
          {blocks.map((b, i) => {
            const x = ((b.time - t0) / span) * 100;
            const isTip = i === blocks.length - 1;
            return (
              <span key={b.height} className="absolute bottom-0 -translate-x-1/2" style={{ left: `${Math.min(x, 100)}%` }}>
                <span className={`block w-[3px] ${isTip ? "h-9 bg-accent" : "h-6 bg-ink"}`} />
              </span>
            );
          })}
          <span className="meta absolute -bottom-6 right-0 text-ink-3">now</span>
          <span className="meta absolute -bottom-6 left-0 text-ink-3">{Math.round(span / 60_000)} min ago</span>
        </div>
        <p className="mt-8 text-[14px] leading-relaxed text-ink-2">
          The last {blocks.length} blocks came on average <span className="font-medium text-ink">{avg.toFixed(1)} minutes</span> apart, from{" "}
          {Math.max(0, Math.min(...gaps)).toFixed(0)} to {Math.max(...gaps).toFixed(0)} minutes. Blocks are found at random; ten minutes is only the
          average.
        </p>
      </div>

      {!compact && (
        <div className="mt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[14px]">
            <p className="meta text-ink-3">Next difficulty adjustment</p>
            <p className="text-ink-2">
              in {r.remaining.toLocaleString("en-US")} blocks, about {etaDays < 1 ? "a day" : `${Math.round(etaDays)} days`} · estimated{" "}
              <span className="font-sans tabular-nums text-ink">
                {r.change >= 0 ? "+" : "−"}
                {Math.abs(r.change).toFixed(1)}%
              </span>
            </p>
          </div>
          <div className="mt-2 h-2 border-[0.5px] border-rule" role="progressbar" aria-valuenow={Math.round(r.progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress through the current difficulty period">
            <div className="h-full bg-ink" style={{ width: `${r.progress}%` }} />
          </div>
        </div>
      )}

      <p className="meta mt-5 text-ink-3">
        Data:{" "}
        <a href="https://mempool.space" target="_blank" rel="noreferrer" className="hover:text-accent">
          mempool.space <IconArrowUpRight />
        </a>{" "}
        · refreshed every 30 seconds
      </p>
    </div>
  );
}

/** Figure wrapper for topic pages. */
export function LiveNetworkFigure() {
  return <LivePulse compact />;
}
