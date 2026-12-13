import type { Block, Category, FigureId, GlossaryTerm, Prediction, QuizQuestion, Relationship, Topic } from "@/content/types";

const LINK_RE = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
const TERM_RE = /\{\{([^|}]+)\|([^}]+)\}\}/g;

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
  quizzes: Record<string, QuizQuestion[]> = {},
  predictions: Partial<Record<FigureId, Prediction>> = {},
  glossary: GlossaryTerm[] = [],
): string[] {
  const problems: string[] = [];
  const slugs = new Set<string>();
  const ids = new Set<string>();
  const published = new Set(
    topics.filter((t) => t.publishedStatus === "published").map((t) => t.slug),
  );
  const catIds = new Set(categories.map((c) => c.id));
  const termSlugs = new Set(glossary.map((g) => g.slug));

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

    if (t.lastReviewed && !/^\d{4}-\d{2}-\d{2}$/.test(t.lastReviewed))
      problems.push(`${t.slug}: lastReviewed must be YYYY-MM-DD`);
    for (const c of t.contributors ?? []) {
      if (!c.name.trim() || !c.contribution.trim()) problems.push(`${t.slug}: contributor needs a name and a contribution`);
      if (c.url && !/^https:\/\//.test(c.url)) problems.push(`${t.slug}: contributor URL must use https`);
    }

    const texts = [
      t.title,
      t.shortDescription,
      t.introduction,
      t.interestingFact.text,
      ...(t.image ? [t.image.alt] : []),
      ...t.content.flatMap(textsOf),
      ...(t.tldr ?? []),
    ];
    if (t.tldr && (t.tldr.length < 3 || t.tldr.length > 5))
      problems.push(`${t.slug}: TL;DR needs 3 to 5 key points (has ${t.tldr.length})`);
    for (const text of texts) {
      if (/[—–]/.test(text)) problems.push(`${t.slug}: contains an em/en dash: "${text.slice(0, 60)}…"`);
      for (const m of text.matchAll(LINK_RE)) {
        const target = m[1];
        if (target === t.slug) problems.push(`${t.slug}: links to itself`);
        else if (!published.has(target))
          problems.push(`${t.slug}: inline link to missing or unpublished topic "${target}"`);
      }
      for (const m of text.matchAll(TERM_RE)) {
        if (!termSlugs.has(m[1])) problems.push(`${t.slug}: glossary link to missing term "${m[1]}"`);
      }
      // The renderer doesn't nest marks: a term inside *italic* or **bold** would show its raw syntax.
      if (/\*[^*"]*\{\{[^}]*\}\}[^*"]*\*/.test(text))
        problems.push(`${t.slug}: glossary link inside *italic* or **bold**: move it outside the marks`);
      if (/\*[^*"]*\[\[[^\]]*\]\][^*"]*\*/.test(text))
        problems.push(`${t.slug}: topic link inside *italic* or **bold**: move it outside the marks`);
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

  // Check-yourself questions: three per published topic, well-formed, house style, valid links.
  for (const slug of Object.keys(quizzes)) {
    if (!slugs.has(slug)) problems.push(`Quiz for unknown topic ${slug}`);
  }
  for (const slug of published) {
    const qs = quizzes[slug] ?? [];
    if (qs.length !== 3) problems.push(`${slug}: needs exactly 3 quiz questions (has ${qs.length})`);
    qs.forEach((qq, i) => {
      const where = `${slug} quiz ${i + 1}`;
      if (qq.options.length < 3 || qq.options.length > 4) problems.push(`${where}: needs 3 or 4 options`);
      if (new Set(qq.options).size !== qq.options.length) problems.push(`${where}: duplicate options`);
      if (qq.answer < 0 || qq.answer >= qq.options.length) problems.push(`${where}: answer index out of range`);
      for (const text of [qq.question, qq.explanation, ...qq.options]) {
        if (/[—–]/.test(text)) problems.push(`${where}: contains an em/en dash`);
        for (const m of text.matchAll(LINK_RE)) {
          if (!published.has(m[1])) problems.push(`${where}: link to missing topic "${m[1]}"`);
        }
        for (const m of text.matchAll(TERM_RE)) {
          if (!termSlugs.has(m[1])) problems.push(`${where}: glossary link to missing term "${m[1]}"`);
        }
      }
    });
  }

  // Guess-first questions on interactive figures.
  for (const [fig, p] of Object.entries(predictions)) {
    if (!p) continue;
    const where = `prediction for ${fig}`;
    if (p.options.length < 2 || p.options.length > 4) problems.push(`${where}: needs 2 to 4 options`);
    if (p.answer < 0 || p.answer >= p.options.length) problems.push(`${where}: answer index out of range`);
    for (const text of [p.question, p.explain, ...p.options]) {
      if (/[—–]/.test(text)) problems.push(`${where}: contains an em/en dash`);
    }
  }

  // Glossary: unique, well-formed, sourced, short, house style, and every cross-reference resolves.
  const seenTerms = new Set<string>();
  const seenNames = new Set<string>();
  for (const g of glossary) {
    const where = `glossary "${g.slug}"`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.slug)) problems.push(`${where}: slug must be lowercase words joined by hyphens`);
    if (seenTerms.has(g.slug)) problems.push(`${where}: duplicate slug`);
    seenTerms.add(g.slug);
    const name = g.term.toLowerCase();
    if (seenNames.has(name)) problems.push(`${where}: duplicate term name "${g.term}"`);
    seenNames.add(name);
    if (g.definition.length > 320) problems.push(`${where}: definition is ${g.definition.length} characters; keep it under 320`);
    if (!/^https:\/\//.test(g.source.url)) problems.push(`${where}: source must be an https URL`);
    if (g.topic && !published.has(g.topic)) problems.push(`${where}: topic "${g.topic}" is missing or unpublished`);
    for (const s of g.see ?? []) {
      if (s === g.slug) problems.push(`${where}: lists itself under "see"`);
      else if (!termSlugs.has(s)) problems.push(`${where}: "see" points to missing term "${s}"`);
    }
    for (const text of [g.term, g.definition, ...(g.aka ?? [])]) {
      if (/[—–]/.test(text)) problems.push(`${where}: contains an em/en dash`);
      for (const m of text.matchAll(LINK_RE)) {
        if (!published.has(m[1])) problems.push(`${where}: link to missing topic "${m[1]}"`);
      }
    }
  }

  return problems;
}
