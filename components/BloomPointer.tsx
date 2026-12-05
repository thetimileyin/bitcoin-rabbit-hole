"use client";

import { useEffect } from "react";

/**
 * Records where the pointer enters and leaves each `.bloom` button, so the
 * orange fill blossoms from that point and retracts toward where it left.
 * One delegated listener for the whole page; no per-button JavaScript.
 */
export function BloomPointer() {
  useEffect(() => {
    const place = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(".bloom") as HTMLElement | null;
      if (!el) return;
      // Ignore moves between children of the same button.
      const related = e.relatedTarget as Node | null;
      if (related && el.contains(related)) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--bx", `${e.clientX - r.left}px`);
      el.style.setProperty("--by", `${e.clientY - r.top}px`);
    };
    // Keyboard focus blooms from the centre.
    const centre = (e: FocusEvent) => {
      const el = (e.target as Element | null)?.closest?.(".bloom") as HTMLElement | null;
      if (!el || !el.matches(":focus-visible")) return;
      el.style.removeProperty("--bx");
      el.style.removeProperty("--by");
    };
    document.addEventListener("pointerover", place, { passive: true });
    document.addEventListener("pointerout", place, { passive: true });
    document.addEventListener("focusin", centre);
    return () => {
      document.removeEventListener("pointerover", place);
      document.removeEventListener("pointerout", place);
      document.removeEventListener("focusin", centre);
    };
  }, []);
  return null;
}
