/**
 * Site search: a small static index scored in the browser.
 * Pure functions only, so the same code runs in the route that builds the index and in the dialog.
 */

export type DocKind = "topic" | "term" | "page";

export interface SearchDoc {
  kind: DocKind;
  title: string;
  href: string;
  /** Where it lives: a category name, "Glossary" or "Page". */
  where: string;
  /** The one-line summary shown under the title. */
  summary: string;
  /** Other names: short titles, aka terms. */
  aka?: string[];
  /** Section headings, for topics. */
  heads?: string[];
  /** Plain body text, for snippets. */
  body?: string;
}

export interface SearchHit {
  doc: SearchDoc;
  score: number;
  /** Text to show under the title: the summary, or a snippet of the body around the match. */
  excerpt: string;
}

const STOP = new Set(
  "a an and are as at be by can do does for from how i in is it its mean means of on or the to was what when where which who why with work works you your".split(" "),
);

export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[‘’]/g, "'");

const words = (s: string) => fold(s).match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? [];

/** Query words, without the filler ("what is a utxo" → ["utxo"]), unless filler is all there is. */
export function queryTokens(q: string): string[] {
  const all = words(q);
  const kept = all.filter((w) => !STOP.has(w));
  return kept.length ? kept : all;
}

interface Prepared {
  doc: SearchDoc;
  title: string[];
  aka: string[];
  heads: string[];
  summary: string[];
  body: string[];
  titleText: string;
  akaText: string[];
}

export function prepare(docs: SearchDoc[]): Prepared[] {
  return docs.map((doc) => ({
    doc,
    title: words(doc.title),
    aka: (doc.aka ?? []).flatMap(words),
    heads: (doc.heads ?? []).flatMap(words),
    summary: words(doc.summary),
    body: words(doc.body ?? ""),
    titleText: queryTokens(doc.title).join(" "),
    akaText: (doc.aka ?? []).map((a) => queryTokens(a).join(" ")),
  }));
}

/** Best match of one word in a list: 2 for the exact word, 1 for a prefix ("halv" → "halving"), 0 for none. */
function hit(list: string[], token: string): number {
  let best = 0;
  for (const w of list) {
    if (w === token) return 2;
    if (token.length >= 2 && w.startsWith(token)) best = 1;
    // Plurals both ways: "utxos" finds "utxo", "fee" finds "fees".
    else if (token.length >= 4 && token.endsWith("s") && w === token.slice(0, -1)) best = Math.max(best, 2);
  }
  return best;
}

const KIND_ORDER: Record<DocKind, number> = { topic: 0, term: 1, page: 2 };

export function search(index: Prepared[], q: string, limit = 12): SearchHit[] {
  const tokens = queryTokens(q);
  if (!tokens.length) return [];
  const phrase = tokens.join(" ");
  const hits: SearchHit[] = [];

  for (const p of index) {
    let score = 0;
    let bodyOnly = true;
    let ok = true;
    for (const t of tokens) {
      const s = Math.max(
        hit(p.title, t) * 10,
        hit(p.aka, t) * 8,
        hit(p.heads, t) * 3,
        hit(p.summary, t) * 2.5,
      );
      const b = hit(p.body, t) * 0.75;
      if (!s && !b) {
        ok = false;
        break;
      }
      if (s) bodyOnly = false;
      score += Math.max(s, b);
    }
    if (!ok) continue;

    // Whole-phrase bonuses: the thing people typed is the thing's name.
    const names = [p.titleText, ...p.akaText];
    if (names.some((n) => n === phrase)) score += 40;
    else if (names.some((n) => n.startsWith(phrase))) score += 15;
    else if (names.some((n) => n.includes(phrase))) score += 8;
    // The question as typed starts the title ("who is satoshi" → "Who is Satoshi Nakamoto?").
    const typed = words(q).join(" ");
    if (typed.includes(" ") && words(p.doc.title).join(" ").startsWith(typed)) score += 30;
    if (p.doc.kind === "page") score -= 2;

    hits.push({ doc: p.doc, score, excerpt: bodyOnly ? snippet(p.doc.body ?? "", tokens) : p.doc.summary });
  }

  return hits
    .sort((a, b) => b.score - a.score || KIND_ORDER[a.doc.kind] - KIND_ORDER[b.doc.kind] || a.doc.title.localeCompare(b.doc.title))
    .slice(0, limit);
}

/** About 140 characters of the body around the first match, cut at word edges. */
function snippet(body: string, tokens: string[]): string {
  const f = fold(body);
  let at = -1;
  for (const t of tokens) {
    const m = new RegExp(`\\b${t.replace(/[^a-z0-9]/g, "")}`).exec(f);
    if (m && (at < 0 || m.index < at)) at = m.index;
  }
  if (at < 0) return body.slice(0, 140);
  let start = Math.max(0, at - 50);
  let end = Math.min(body.length, start + 140);
  if (start > 0) start = body.indexOf(" ", start) + 1;
  if (end < body.length) end = body.lastIndexOf(" ", end);
  return `${start > 0 ? "…" : ""}${body.slice(start, end).trim()}${end < body.length ? "…" : ""}`;
}

/** Splits text into plain and matched parts for highlighting: words that start with a query word. */
export function marks(text: string, tokens: string[]): { text: string; hit: boolean }[] {
  if (!tokens.length) return [{ text, hit: false }];
  const out: { text: string; hit: boolean }[] = [];
  const re = /[\p{L}\p{N}]+(?:'[\p{L}]+)?/gu;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const w = fold(m[0]);
    if (!tokens.some((t) => w.startsWith(t) || (t.length >= 4 && t.endsWith("s") && w === t.slice(0, -1)))) continue;
    if (m.index > last) out.push({ text: text.slice(last, m.index), hit: false });
    out.push({ text: m[0], hit: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), hit: false });
  return out;
}
