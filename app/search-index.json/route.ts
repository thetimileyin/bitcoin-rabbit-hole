import { glossary } from "@/content/glossary";
import { blockText, getCategory, getPublishedTopics, getTopic, plainText } from "@/lib/content";
import type { SearchDoc } from "@/lib/search";

/** The search index, built once at build time and fetched by the search dialog on first open. */
export const dynamic = "force-static";

const PAGES: SearchDoc[] = [
  { kind: "page", title: "Start here", href: "/start", where: "Page", summary: "Bitcoin from zero in ten short stops, in order.", aka: ["beginner", "begin", "new", "getting started", "basics", "first"] },
  { kind: "page", title: "All topics", href: "/topics", where: "Page", summary: "The index: every topic, grouped by category.", aka: ["index", "contents", "categories"] },
  { kind: "page", title: "Glossary", href: "/glossary", where: "Page", summary: "Short, sourced definitions of the words you meet in Bitcoin.", aka: ["definitions", "terms", "dictionary", "jargon"] },
  { kind: "page", title: "Exploration map", href: "/map", where: "Page", summary: "Every topic and how they connect, on one map.", aka: ["map", "graph", "connections"] },
  { kind: "page", title: "Practice wallet", href: "/play/wallet", where: "Page", summary: "Make a wallet, back it up, receive, send and spot a scam, with practice sats.", aka: ["practice", "try", "demo", "simulator", "wallet", "sandbox"] },
  { kind: "page", title: "Find the thread", href: "/play", where: "Page", summary: "A game: get from one topic to another through the links between them.", aka: ["game", "play", "puzzle"] },
  { kind: "page", title: "Your fall", href: "/fall", where: "Page", summary: "The topics you have read so far, as a path.", aka: ["history", "progress", "trail"] },
  { kind: "page", title: "Contribute", href: "/contribute", where: "Page", summary: "Report an error, suggest a source, a connection or a topic.", aka: ["help", "mistake", "correction", "github"] },
  { kind: "page", title: "Fall in", href: "/random", where: "Page", summary: "Drop into a random topic.", aka: ["random", "surprise me", "take me somewhere"] },
];

export function GET() {
  const topics: SearchDoc[] = getPublishedTopics().map((t) => ({
    kind: "topic",
    title: t.title,
    href: `/topics/${t.slug}`,
    where: getCategory(t.category).name,
    summary: t.shortDescription,
    aka: [t.shortTitle],
    heads: t.content.filter((b) => b.type === "h").map((b) => b.text),
    body: [t.introduction, ...t.content.map(blockText), t.interestingFact.text].map(plainText).join(" ").replace(/\s+/g, " "),
  }));

  const terms: SearchDoc[] = glossary.map((g) => ({
    kind: "term",
    title: g.term,
    href: `/glossary#${g.slug}`,
    where: g.topic ? `Glossary · ${getTopic(g.topic)?.shortTitle ?? ""}` : "Glossary",
    summary: plainText(g.definition),
    aka: g.aka,
  }));

  return Response.json([...topics, ...terms, ...PAGES]);
}
