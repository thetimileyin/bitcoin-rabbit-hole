/**
 * "Take me somewhere", pointed: two answers (how much you know, what you are curious about)
 * that steer the random pick, so a newcomer is not dropped into Lightning invoices.
 * Remembered in localStorage; changed from the "Landed at random" note on a topic.
 */
import type { CategoryId, Difficulty } from "@/content/types";
import { pickRandom } from "@/lib/trail";

export type Level = "new" | "basics" | "technical";
export type Interest = "money" | "workings" | "privacy" | "payments";
export type Compass = { level: Level | null; interests: Interest[] };
export type TopicLite = { slug: string; level: Difficulty; category: CategoryId };

const KEY = "brh:compass";

export const LEVELS: { id: Level; label: string; hint: string }[] = [
  { id: "new", label: "New to it", hint: "Start from the ground up" },
  { id: "basics", label: "I know the basics", hint: "Wallets and mining ring a bell" },
  { id: "technical", label: "I'm technical", hint: "Hashes and UTXOs are fine" },
];

export const INTERESTS: { id: Interest; label: string; hint: string }[] = [
  { id: "money", label: "Money", hint: "Inflation, sound money, the history" },
  { id: "workings", label: "How it works", hint: "Blocks, mining, transactions" },
  { id: "privacy", label: "Privacy", hint: "What others can see" },
  { id: "payments", label: "Using it", hint: "Wallets, buying, sending, Lightning" },
];

const INTEREST_CATEGORIES: Record<Interest, CategoryId[]> = {
  money: ["money", "history"],
  workings: ["basics", "technology", "mining"],
  privacy: ["privacy"],
  payments: ["using", "payments"],
};

/** The levels to try, closest first. A newcomer can be nudged one step up, never two. */
const LEVEL_TIERS: Record<Level, Difficulty[][]> = {
  new: [["Starter"], ["Starter", "Intermediate"]],
  basics: [["Starter", "Intermediate"]],
  technical: [["Intermediate", "Deep"], ["Starter", "Intermediate", "Deep"]],
};

export function readCompass(): Compass | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw);
    const level = LEVELS.some((l) => l.id === c?.level) ? (c.level as Level) : null;
    const interests = Array.isArray(c?.interests)
      ? (c.interests as unknown[]).filter((i): i is Interest => INTERESTS.some((x) => x.id === i))
      : [];
    return { level, interests };
  } catch {
    return null;
  }
}

export function writeCompass(c: Compass) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(c));
  } catch {}
}

/**
 * A topic that fits the answers, preferring ones not seen recently. When everything that fits
 * has been seen, it widens: first the level by a step, then the interests, then anything at all.
 */
export function pickFor(topics: TopicLite[], compass: Compass | null, trail: string[], current?: string): string | null {
  const all = topics.map((t) => t.slug);
  if (!compass) return pickRandom(all, trail, current);

  const tiers = compass.level ? LEVEL_TIERS[compass.level] : [null];
  const cats = compass.interests.length ? new Set(compass.interests.flatMap((i) => INTEREST_CATEGORIES[i])) : null;
  const fits = (t: TopicLite, levels: Difficulty[] | null, useCats: boolean) =>
    (!levels || levels.includes(t.level)) && (!useCats || !cats || cats.has(t.category));

  const pools: string[][] = [
    ...tiers.map((levels) => topics.filter((t) => fits(t, levels, true))),
    ...tiers.map((levels) => topics.filter((t) => fits(t, levels, false))),
  ].map((p) => p.map((t) => t.slug));

  const recent = new Set(trail.slice(-Math.max(1, Math.floor(all.length * 0.6))));
  for (const pool of pools) {
    const fresh = pool.filter((s) => s !== current && !recent.has(s));
    if (fresh.length) return fresh[Math.floor(Math.random() * fresh.length)];
  }
  // Everything that fits has been seen lately: anywhere but here, still at the right level.
  for (const pool of pools) {
    const elsewhere = pool.filter((s) => s !== current);
    if (elsewhere.length) return elsewhere[Math.floor(Math.random() * elsewhere.length)];
  }
  return pickRandom(all, trail, current);
}
