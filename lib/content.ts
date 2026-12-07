import { allTopics, categories, glossary, predictions, quizzes, relationships } from "@/content";
import type {
  QuizQuestion,
  Block,
  Category,
  CategoryId,
  Relationship,
  RelationType,
  Topic,
} from "@/content/types";
import { validateContent } from "./validate";
import { RELATION_LABELS } from "./relations";

/* ------------------------------------------------------------------ */
/* Validation runs once at module load. A broken link fails the build. */
/* ------------------------------------------------------------------ */
const problems = validateContent(allTopics, relationships, categories, quizzes, predictions, glossary);
if (problems.length > 0) {
  throw new Error(
    `Content validation failed:\n${problems.map((p) => `  - ${p}`).join("\n")}`,
  );
}

const published = allTopics.filter((t) => t.publishedStatus === "published");
const bySlug = new Map(published.map((t) => [t.slug, t]));
const publishedEdges = relationships.filter(
  (r) => bySlug.has(r.from) && bySlug.has(r.to),
);

export { RELATION_LABELS };

export interface Connection {
  topic: Topic;
  type: RelationType;
  /** true when this topic is the `from` side of the edge */
  outgoing: boolean;
  label: string;
  note: string;
}

export function getQuiz(slug: string): QuizQuestion[] {
  return quizzes[slug] ?? [];
}

export function getPublishedTopics(): Topic[] {
  return published;
}

export function getTopic(slug: string): Topic | undefined {
  return bySlug.get(slug);
}

export function getCategories(): Category[] {
  return categories;
}

export function getCategory(id: CategoryId): Category {
  const c = categories.find((c) => c.id === id);
  if (!c) throw new Error(`Unknown category ${id}`);
  return c;
}

export function getTopicsByCategory(id: CategoryId): Topic[] {
  return published.filter((t) => t.category === id);
}

export function getEdges(): Relationship[] {
  return publishedEdges;
}

export function getConnections(slug: string): Connection[] {
  const out: Connection[] = [];
  for (const r of publishedEdges) {
    if (r.from === slug) {
      out.push({
        topic: bySlug.get(r.to)!,
        type: r.type,
        outgoing: true,
        label: RELATION_LABELS[r.type].forward,
        note: r.note,
      });
    } else if (r.to === slug) {
      out.push({
        topic: bySlug.get(r.from)!,
        type: r.type,
        outgoing: false,
        label: RELATION_LABELS[r.type].inverse,
        note: r.note,
      });
    }
  }
  return out.sort(
    (a, b) =>
      RELATION_LABELS[a.type].order - RELATION_LABELS[b.type].order ||
      Number(b.outgoing) - Number(a.outgoing),
  );
}

/** Group connections by their display label, preserving order. */
export function groupConnections(conns: Connection[]): [string, Connection[]][] {
  const groups = new Map<string, Connection[]>();
  for (const c of conns) {
    const list = groups.get(c.label) ?? [];
    list.push(c);
    groups.set(c.label, list);
  }
  return [...groups.entries()];
}

/**
 * Pick up to `n` next explorations. Prefers forward momentum ("leads to"),
 * then things this topic explains or makes possible, and spreads across categories.
 */
export function suggestNext(slug: string, n = 3): Connection[] {
  const topic = bySlug.get(slug);
  if (!topic) return [];
  const score = (c: Connection) => {
    let s = 0;
    if (c.type === "leads-to" && c.outgoing) s += 6;
    if (c.type === "explains" && c.outgoing) s += 4;
    if (c.type === "built-on" && !c.outgoing) s += 4; // this topic is a foundation for it
    if (c.type === "predecessor-of" && c.outgoing) s += 4;
    if (c.type === "contrasts-with") s += 3;
    if (c.type === "built-on" && c.outgoing) s += 2;
    if (c.topic.category !== topic.category) s += 1.5;
    return s;
  };
  const ranked = getConnections(slug).sort((a, b) => score(b) - score(a));
  const picked: Connection[] = [];
  const usedCats = new Set<string>();
  for (const c of ranked) {
    if (picked.length >= n) break;
    if (usedCats.has(c.topic.category) && ranked.length > n) continue;
    picked.push(c);
    usedCats.add(c.topic.category);
  }
  for (const c of ranked) {
    if (picked.length >= n) break;
    if (!picked.includes(c)) picked.push(c);
  }
  return picked;
}

/* ----------------------------- reading time ----------------------------- */

export function blockText(b: Block): string {
  switch (b.type) {
    case "p":
    case "h":
      return b.text;
    case "list":
      return b.items.join(" ");
    case "quote":
      return b.text;
    case "compare":
      return b.columns.flatMap((c) => [c.title, ...c.points]).join(" ");
    case "timeline":
      return b.events.map((e) => e.text).join(" ");
    case "figure":
      return b.caption;
    case "definition":
      return `${b.term} ${b.text}`;
  }
}

export function plainText(s: string): string {
  return s
    .replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\{\{([^|}]+)\|([^}]+)\}\}/g, "$2")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1");
}

export function wordCount(topic: Topic): number {
  const text = [
    topic.introduction,
    ...topic.content.map(blockText),
    topic.interestingFact.text,
  ]
    .map(plainText)
    .join(" ");
  return text.split(/\s+/).filter(Boolean).length;
}

export function readingTime(topic: Topic): number {
  if (topic.estimatedReadingTime) return topic.estimatedReadingTime;
  // ~200 wpm for considered reading, plus ~30s for the figure.
  const minutes = wordCount(topic) / 200 + (topic.image ? 0.5 : 0);
  return Math.max(1, Math.round(minutes));
}

/* --------------------------- graph statistics --------------------------- */

export function degree(slug: string): number {
  return publishedEdges.filter((r) => r.from === slug || r.to === slug).length;
}

/** Lightweight graph payload for client components. */
export interface GraphNode {
  slug: string;
  title: string;
  shortTitle: string;
  category: CategoryId;
  shortDescription: string;
  readingTime: number;
}
export interface GraphEdge {
  from: string;
  to: string;
  type: RelationType;
  note: string;
}

export function getGraph(): { nodes: GraphNode[]; edges: GraphEdge[] } {
  return {
    nodes: published.map((t) => ({
      slug: t.slug,
      title: t.title,
      shortTitle: t.shortTitle,
      category: t.category,
      shortDescription: t.shortDescription,
      readingTime: readingTime(t),
    })),
    edges: publishedEdges.map((r) => ({
      from: r.from,
      to: r.to,
      type: r.type,
      note: r.note,
    })),
  };
}
