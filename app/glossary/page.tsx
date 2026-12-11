import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import Link from "next/link";
import { glossary } from "@/content/glossary";
import { GlossaryList, type GlossaryEntry } from "@/components/GlossaryList";
import { PageFall } from "@/components/PageFall";
import { getTopic } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: "Glossary",
  description: "Short, sourced definitions of the words you meet in Bitcoin, each linked to the topic that explains it.",
  path: "/glossary",
});

export default function GlossaryPage() {
  const terms = [...glossary].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
  const names = new Map(glossary.map((g) => [g.slug, g.term]));
  const entries: GlossaryEntry[] = terms.map((g) => {
    const topic = g.topic ? getTopic(g.topic) : undefined;
    return {
      ...g,
      topicTitle: topic?.shortTitle,
      seeTerms: (g.see ?? []).map((s) => ({ slug: s, term: names.get(s) ?? s })),
    };
  });

  return (
    <PageFall>
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <header className="pt-14 md:pt-20">
          <h1 className="display settle text-[clamp(2.75rem,7.5vw,6.5rem)]">Glossary</h1>
          <p className="settle-2 mt-6 max-w-[48ch] font-sans text-[1.375rem] leading-[1.45] text-ink-2">
            The words you meet down the hole, in a sentence or two. When one needs more than that, it links to the{" "}
            <Link href="/topics" className="topic-link">topic</Link> that explains it properly.
          </p>
        </header>
        <GlossaryList entries={entries} />
      </div>
    </PageFall>
  );
}
