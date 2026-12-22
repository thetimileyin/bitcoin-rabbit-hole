"use client";

import { useEffect, useRef } from "react";

/** One metre of rabbit hole is 100 px of page. */
const METRE = 100;
/** The sticky header covers the top of the window. */
const HEADER = 64;
const LABELS = Array.from({ length: 40 }, (_, i) => (i + 1) * 5);

/**
 * A ruler down the left edge of the page, with a marker that sinks down the window as you
 * scroll and reads how far you have fallen: 0 at the top, the page's full depth at the end. Decorative, and hidden on phones, where there is no margin for it.
 * The ticks sit behind the page's solid bands; the marker rides over them.
 */
export function DepthGauge() {
  const track = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      if (!track.current || !marker.current) return;
      const t = track.current.getBoundingClientRect();
      const view = window.innerHeight - HEADER;
      const p = Math.min(1, Math.max(0, (HEADER - t.top) / Math.max(1, t.height - view)));
      marker.current.style.setProperty("--p", p.toFixed(4));
      marker.current.textContent = `${((p * t.height) / METRE).toFixed(1)} m`;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="gauge gauge-ticks">
        {LABELS.map((n) => (
          <span key={n} className="gauge-label" style={{ top: n * METRE }}>
            {n}
          </span>
        ))}
      </div>
      <div ref={track} aria-hidden="true" className="gauge gauge-track">
        <span ref={marker} className="gauge-marker">
          0.0 m
        </span>
      </div>
    </>
  );
}
