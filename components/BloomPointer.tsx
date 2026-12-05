"use client";

import { useEffect } from "react";

/**
 * Powers the `.bloom` buttons. For each button it keeps an orange copy of the
 * button's own label (`.bloom-fill`) laid exactly on top and masked by a circle,
 * and records where the pointer entered or left so the circle grows from, and
 * shrinks toward, that point. Keyboard focus blooms from the centre.
 * One delegated listener for the whole page; buttons need only the class.
 */
function syncFill(el: HTMLElement) {
  let fill = el.querySelector<HTMLElement>(":scope > .bloom-fill");
  const fresh = !fill;
  if (!fill) {
    fill = document.createElement("span");
    fill.className = "bloom-fill";
    fill.setAttribute("aria-hidden", "true");
    // Start fully closed even though the button is already hovered, so it animates open.
    fill.style.clipPath = "circle(0px at var(--bx, 50%) var(--by, 50%))";
  }
  // Mirror the current label (it may have changed since last time, e.g. "Next question").
  const copy = document.createDocumentFragment();
  el.childNodes.forEach((n) => {
    if (n !== fill) copy.appendChild(n.cloneNode(true));
  });
  fill.replaceChildren(copy);
  fill.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  if (fresh) {
    el.appendChild(fill);
    void fill.getBoundingClientRect(); // commit the closed state before opening
    fill.style.removeProperty("clip-path");
  }
}

export function BloomPointer() {
  useEffect(() => {
    const at = (el: HTMLElement, x: number, y: number) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--bx", `${x - r.left}px`);
      el.style.setProperty("--by", `${y - r.top}px`);
    };
    const over = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(".bloom") as HTMLElement | null;
      if (!el) return;
      const related = e.relatedTarget as Node | null;
      if (related && el.contains(related)) return; // moving between children
      at(el, e.clientX, e.clientY);
      syncFill(el);
    };
    const out = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(".bloom") as HTMLElement | null;
      if (!el) return;
      const related = e.relatedTarget as Node | null;
      if (related && el.contains(related)) return;
      at(el, e.clientX, e.clientY); // retract toward the exit point
    };
    const focus = (e: FocusEvent) => {
      const el = (e.target as Element | null)?.closest?.(".bloom") as HTMLElement | null;
      if (!el || !el.matches(":focus-visible")) return;
      el.style.removeProperty("--bx");
      el.style.removeProperty("--by");
      syncFill(el);
    };
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerout", out, { passive: true });
    document.addEventListener("focusin", focus);
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("focusin", focus);
    };
  }, []);
  return null;
}
