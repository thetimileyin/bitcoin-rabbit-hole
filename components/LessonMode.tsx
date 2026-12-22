"use client";

import { IconArrowDown } from "@/components/icons";
import { useSyncExternalStore } from "react";

/**
 * Full lesson or TL;DR. The choice lives on <html data-lesson>, set before first
 * paint by a script in the layout, so the page never flashes the wrong view.
 * It is remembered in localStorage and applies to every topic that has key points.
 */
export type Mode = "full" | "tldr";

const KEY = "brh:lesson";
const EVENT = "brh:lesson-change";

/** Runs in <head> before paint. Kept tiny and dependency-free. */
export const LESSON_MODE_SCRIPT = `try{if(localStorage.getItem("${KEY}")==="tldr")document.documentElement.dataset.lesson="tldr"}catch(e){}`;

function read(): Mode {
  return document.documentElement.dataset.lesson === "tldr" ? "tldr" : "full";
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

function setMode(mode: Mode) {
  if (mode === "tldr") document.documentElement.dataset.lesson = "tldr";
  else delete document.documentElement.dataset.lesson;
  try {
    localStorage.setItem(KEY, mode);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function useMode(): Mode {
  return useSyncExternalStore(subscribe, read, () => "full");
}

/** The switch above the lesson: two cells, the chosen one filled in. */
export function LessonToggle({ minutes, tldrMinutes }: { minutes: number; tldrMinutes: number }) {
  const mode = useMode();
  const options: { id: Mode; label: string; time: number }[] = [
    { id: "full", label: "Full lesson", time: minutes },
    { id: "tldr", label: "TL;DR", time: tldrMinutes },
  ];
  return (
    <div role="group" aria-label="How to read this topic" className="grid grid-cols-2 border-b border-rule">
      {options.map((o) => {
        const on = mode === o.id;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => setMode(o.id)}
            className={`flex items-baseline justify-between gap-2 px-4 py-4 text-[15px] transition-colors duration-200 md:px-8 ${
              on ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2 hover:text-ink"
            }`}
          >
            <span className="font-medium">{o.label}</span>
            <span className={`meta ${on ? "text-paper/70" : "text-ink-3"}`}>{o.time} min</span>
          </button>
        );
      })}
    </div>
  );
}

/** At the end of the key points: back to the whole lesson, from the top. */
export function ReadFullLesson() {
  return (
    <button
      type="button"
      onClick={() => {
        setMode("full");
        requestAnimationFrame(() => document.getElementById("lesson")?.scrollIntoView({ block: "start" }));
      }}
      className="press group mt-10 inline-flex items-center gap-3 bg-ink px-5 py-3 text-[15px] font-medium text-paper bloom"
    >
      Read the full lesson <IconArrowDown className="arrow" />
    </button>
  );
}
