"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * Lays a figure out at its normal column width, then scales it to fit the capture frame.
 * Used only by /still, the page the still-capture script photographs.
 */
export function StillFit({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const fit = () => {
      el.style.scale = "1";
      const { width, height } = el.getBoundingClientRect();
      const room = { w: window.innerWidth - 64, h: window.innerHeight - 64 };
      el.style.scale = String(Math.min(1.25, room.w / width, room.h / height));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="fixed inset-0 z-[9999] grid place-items-center overflow-hidden bg-paper">
      <style>{"nextjs-portal{display:none!important} *{animation:none!important;transition:none!important}"}</style>
      <div ref={inner} className="@container w-[640px] origin-center">
        {children}
      </div>
    </div>
  );
}
