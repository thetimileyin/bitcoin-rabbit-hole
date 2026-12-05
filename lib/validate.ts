import type { Block, Category, Relationship, Topic } from "@/content/types";

const LINK_RE = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;

function textsOf(b: Block): string[] {
  switch (b.type) {
    case "p":
    case "h":
      return [b.text];
    case "list":
      return b.items;
    case "quote":
      return [b.text, b.cite];
    case "compare":
      return b.columns.flatMap((c) => [c.title, ...c.points]);
    case "timeline":
      return b.events.flatMap((e) => [e.date, e.text]);
    case "figure":
      return [b.caption];
    case "definition":
      return [b.term, b.text];
  }
}

/**
 * Returns a list of human-readable problems. Empty means valid.
 * Rules:
 *  - unique ids and slugs
 *  - every category exists
 *  - every relationship endpoint exists, no self-links, no duplicates
 *  - every inline [[slug|label]] link points to a published topic
 *  - every published topic has at least 3 connections and at least one source
 *  - no em or en dashes in user-facing copy (house style)
 */
export function validateContent(
  topics: Topic[],
  relationships: Relationship[],
  categories: Category[],
): string[] {
  const problems: string[] = [];
  const slugs = new Set<string>();
  const ids = new Set<string>();
  const published = new Set(
    topics.filter((t) => t.publishedStatus === "published").map((t) => t.slug),
  );
  const catIds = new Set(categories.map((c) => c.id));

  for (const t of topics) {
    if (slugs.has(t.slug)) problems.push(`Duplicate slug: ${t.slug}`);
    if (ids.has(t.id)) problems.push(`Duplicate id: ${t.id}`);
    slugs.add(t.slug);
    ids.add(t.id);
    if (!catIds.has(t.category)) problems.push(`${t.slug}: unknown category ${t.category}`);
    if (t.sources.length === 0) problems.push(`${t.slug}: has no sources`);
    for (const s of t.sources) {
      if (!/^https?:\/\//.test(s.url)) problems.push(`${t.slug}: invalid source URL ${s.url}`);
    }

    const texts = [
      t.title,
      t.shortDescription,
      t.introduction,
      t.interestingFact.text,
      ...(t.image ? [t.image.alt] : []),
      ...t.content.flatMap(textsOf),
    ];
    for (const text of texts) {
      if (/[—–]/.test(text)) problems.push(`${t.slug}: contains an em/en dash: "${text.slice(0, 60)}…"`);
      for (const m of text.matchAll(LINK_RE)) {
        const target = m[1];
        if (target === t.slug) problems.push(`${t.slug}: links to itself`);
        else if (!published.has(target))
          problems.push(`${t.slug}: inline link to missing or unpublished topic "${target}"`);
      }
    }
  }

  const seen = new Set<string>();
  for (const r of relationships) {
    if (!slugs.has(r.from)) problems.push(`Relationship from unknown topic ${r.from}`);
    if (!slugs.has(r.to)) problems.push(`Relationship to unknown topic ${r.to}`);
    if (r.from === r.to) problems.push(`Self relationship on ${r.from}`);
    const key = [r.from, r.to].sort().join("::");
    if (seen.has(key)) problems.push(`Duplicate relationship between ${r.from} and ${r.to}`);
    seen.add(key);
    if (/[—–]/.test(r.note)) problems.push(`Relationship ${r.from} → ${r.to} note contains a dash`);
  }

  for (const slug of published) {
    const d = relationships.filter(
      (r) => (r.from === slug && published.has(r.to)) || (r.to === slug && published.has(r.from)),
    ).length;
    if (d < 3) problems.push(`${slug}: only ${d} connection(s); every topic needs at least 3`);
  }

  return problems;
}
