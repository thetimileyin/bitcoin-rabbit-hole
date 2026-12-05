"use client";

/**
 * "Your trail": the topics visited in this browser session.
 * Stored in sessionStorage only. Nothing leaves the device, and it clears when the tab closes.
 */
import { useSyncExternalStore } from "react";

const KEY = "brh:trail";
const MAX = 40;
const EVENT = "brh:trail-change";

export function readTrail(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

let cache: string[] = [];
let cacheRaw: string | null = null;
function snapshot(): string[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.sessionStorage.getItem(KEY);
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cache = readTrail();
  }
  return cache;
}
const EMPTY: string[] = [];

export function recordVisit(slug: string) {
  if (typeof window === "undefined") return;
  const trail = readTrail();
  if (trail[trail.length - 1] === slug) return;
  const next = [...trail, slug].slice(-MAX);
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: the trail is a nicety, not a requirement */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function clearTrail() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useTrail(): string[] {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

/** Unique slugs in visit order, most recent last. */
export function uniqueTrail(trail: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (let i = trail.length - 1; i >= 0; i--) {
    if (!seen.has(trail[i])) {
      seen.add(trail[i]);
      out.unshift(trail[i]);
    }
  }
  return out;
}

/**
 * Pick a random topic, avoiding the current one and recently visited ones
 * whenever alternatives exist. Returns null for an empty collection.
 */
export function pickRandom(slugs: string[], trail: string[], current?: string): string | null {
  if (slugs.length === 0) return null;
  const recent = new Set(trail.slice(-Math.max(1, Math.floor(slugs.length * 0.6))));
  const fresh = slugs.filter((s) => s !== current && !recent.has(s));
  const notCurrent = slugs.filter((s) => s !== current);
  const pool = fresh.length ? fresh : notCurrent.length ? notCurrent : slugs;
  return pool[Math.floor(Math.random() * pool.length)];
}
