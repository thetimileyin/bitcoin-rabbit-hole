"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * A glossary term in running text. Pointing at it (or focusing it) shows the
 * definition; clicking opens the term in the glossary. On touch screens there
 * is no hover, so a tap goes straight to the glossary.
 */
export function TermLink({ slug, term, definition, children }: { slug: string; term: string; definition: string; children: React.ReactNode }) {
  const id = useId();
  const anchor = useRef<HTMLAnchorElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const show = useCallback((delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), delay);
  }, []);
  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(false);
    setPos(null);
  }, []);

  // Place it above the word, or below when there isn't room, and keep it inside the window.
  useLayoutEffect(() => {
    if (!open || !anchor.current || !tip.current) return;
    const a = anchor.current.getClientRects()[0] ?? anchor.current.getBoundingClientRect();
    const t = tip.current.getBoundingClientRect();
    const gap = 10;
    const vw = document.documentElement.clientWidth;
    const above = a.top - t.height - gap;
    const top = above > 72 ? above : a.bottom + gap;
    const left = Math.min(Math.max(a.left + a.width / 2 - t.width / 2, 12), vw - t.width - 12);
    setPos({ top, left });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", hide);
    };
  }, [open, hide]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const fine = () => typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;

  return (
    <>
      <Link
        ref={anchor}
        href={`/glossary#${slug}`}
        className="term-link"
        aria-describedby={open ? id : undefined}
        onPointerEnter={(e) => e.pointerType === "mouse" && fine() && show(250)}
        onPointerLeave={hide}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && show(0)}
        onBlur={hide}
        onClick={hide}
      >
        {children}
      </Link>
      {open &&
        createPortal(
          <span
            ref={tip}
            id={id}
            role="tooltip"
            className="pointer-events-none fixed z-[60] block w-[min(20rem,calc(100vw-24px))] border-[0.5px] border-rule bg-paper p-4 font-sans shadow-float"
            style={pos ? { top: pos.top, left: pos.left } : { top: 0, left: 0, visibility: "hidden" }}
          >
            <span className="kicker block text-accent">Glossary</span>
            <span className="mt-1.5 block text-[15px] font-semibold tracking-[-0.01em] text-ink">{term}</span>
            <span className="mt-1 block text-[14px] leading-relaxed text-ink-2">{definition}</span>
          </span>,
          document.body,
        )}
    </>
  );
}
