"use client";

/** Small pieces shared by the interactive figures: a tween, readouts, sliders, chips. */

import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";

export const chip =
  "press border-[0.5px] px-3 py-2 font-sans tabular-nums text-[13px] bloom aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper";

export function Readout({ label, children, accent }: { label: string; children: ReactNode; accent?: boolean }) {
  return (
    <div className="min-w-0 bg-paper-2 px-3 py-2.5">
      <dt className="meta text-ink-3">{label}</dt>
      <dd className={`mt-1 font-sans tabular-nums text-[16px] ${accent ? "text-accent" : ""}`}>{children}</dd>
    </div>
  );
}

export const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * Glides a number toward its target, so curves morph and readouts roll.
 * Jumps straight there while dragging (the finger leads) or with reduced motion.
 */
export function useTween(target: number, { duration = 480, instant = false } = {}) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (instant || reduced || from === target) {
      current.current = target;
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      current.current = from + (target - from) * easeOut(t);
      setValue(current.current);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // Land exactly, even if frames are throttled in a background tab.
    const land = setTimeout(() => {
      cancelAnimationFrame(raf);
      current.current = target;
      setValue(target);
    }, duration + 60);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(land);
    };
  }, [target, duration, instant]);
  return value;
}

/** A labelled range input with its value shown on the right. */
export function Slider(props: {
  label: string;
  value: number;
  shown: string;
  min: number;
  max: number;
  step: number;
  valuetext: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="meta text-ink-3">{props.label}</label>
        <span className="font-sans tabular-nums text-[14px]">{props.shown}</span>
      </div>
      <input
        id={id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        aria-valuetext={props.valuetext}
        className="mt-1.5 w-full accent-[var(--accent)]"
      />
    </div>
  );
}

/** Keep receiving moves while the pointer is held, even outside the chart. */
export function capture(e: PointerEvent<SVGSVGElement>) {
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
  } catch {
    /* an unusual pointer; dragging still works inside the chart */
  }
}

/** Pointer position across an SVG's plot area, as a 0–1 fraction. */
export function fractionAcross(e: PointerEvent<SVGSVGElement>, W: number, L: number, R: number) {
  const box = e.currentTarget.getBoundingClientRect();
  const vx = ((e.clientX - box.left) / box.width) * W;
  return Math.min(1, Math.max(0, (vx - L) / (W - L - R)));
}

