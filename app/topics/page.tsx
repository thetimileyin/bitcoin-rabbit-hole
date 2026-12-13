import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import Link from "next/link";
import { ViewTransition } from "react";
import { PageFall } from "@/components/PageFall";
import { IconArrowRight } from "@/components/icons";
import type { CategoryId, FigureId } from "@/content/types";
import { degree, getCategories, getTopic, getTopicsByCategory, readingTime } from "@/lib/content";

/** One hands-on figure per category, where there is one worth starting with. */
const TRY: Partial<Record<CategoryId, { topic: string; figure: FigureId; label: string }>> = {
  mining: { topic: "proof-of-work", figure: "pow-miner", label: "Mine a block by hand" },
  money: { topic: "supply-cap", figure: "halving-scrubber", label: "Scrub through every halving" },
  technology: { topic: "bitcoin-transaction", figure: "payment-journey", label: "Follow a payment" },
  payments: { topic: "lightning-network", figure: "ln-router", label: "Route a Lightning payment" },
  history: { topic: "genesis-block", figure: "genesis-hex", label: "Decode the first block" },
};

/** Only link a figure that is really on that page, so a content edit can't leave a dead "Try it". */
function tryFor(id: CategoryId) {
  const t = TRY[id];
  const topic = t && getTopic(t.topic);
  if (!t || !topic) return null;
  const there = topic.image?.figure === t.figure || topic.content.some((b) => b.type === "figure" && b.figure === t.figure);
  return there ? t : null;
}

export const metadata: Metadata = pageMeta({
  title: "All topics",
  description: "Every topic in Bitcoin Rabbit Hole, grouped by category.",
  path: "/topics",
});

export default function TopicsIndex() {
  const categories = getCategories();
  return (
    <PageFall>
    <div className="mx-auto max-w-[1400px] px-4 md:px-8">
      <header className="pt-14 md:pt-20">
        <h1 className="display settle text-[clamp(2.25rem,6vw,5.25rem)]">The index</h1>
        <p className="settle-2 mt-6 max-w-[48ch] font-sans text-[1.375rem] leading-[1.45] text-ink-2">
          Every topic, grouped by category. There is no correct order. Start wherever you are curious, or look up a single word in the{" "}
          <Link href="/glossary" className="topic-link">glossary</Link>.
        </p>
        <nav aria-label="Jump to category" className="settle-3 no-scrollbar -mx-4 mt-10 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {categories.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="press shrink-0 border-[0.5px] border-rule px-3.5 py-2 text-[14px] bloom">
              {c.name}
            </a>
          ))}
        </nav>
      </header>

      <div className="mt-16 md:mt-24">
        {categories.map((c) => {
          const topics = getTopicsByCategory(c.id);
          return (
            <section key={c.id} id={c.id} aria-labelledby={`h-${c.id}`} className="grid scroll-mt-24 gap-6 border-t-[0.5px] border-rule py-10 md:grid-cols-12 md:py-14">
              <div className="md:col-span-4">
                <h2 id={`h-${c.id}`} className="display text-[1.875rem] md:text-[2.375rem]">
                  {c.name}
                </h2>
                <p className="mt-3 max-w-[36ch] text-[15px] leading-relaxed text-ink-2">{c.description}</p>
                {tryFor(c.id) && (
                  <Link
                    href={`/topics/${tryFor(c.id)!.topic}#fig-${tryFor(c.id)!.figure}`}
                    className="group mt-5 inline-flex items-baseline gap-3 text-[15px] font-medium hover:text-accent"
                  >
                    <span className="meta text-accent">Try it</span>
                    <span>
                      {tryFor(c.id)!.label} <IconArrowRight className="arrow" />
                    </span>
                  </Link>
                )}
              </div>
              <ul className="md:col-span-8">
                {topics.length === 0 && (
                  <li className="text-ink-3">Topics for this category are on their way.</li>
                )}
                {topics.map((t) => (
                  <li key={t.slug} className="border-b-[0.5px] border-rule first:border-t-[0.5px] md:first:border-t-0">
                    <Link href={`/topics/${t.slug}`} className="group grid gap-1 py-4 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-6">
                      <span>
                        <ViewTransition name={`title-${t.slug}`} share="title-morph" default="none">
                          <span className="inline-block text-[1.25rem] font-semibold tracking-[-0.02em] transition-colors group-hover:text-accent md:text-[1.375rem]">
                            {t.title}
                          </span>
                        </ViewTransition>
                        <span className="mt-1 block max-w-[60ch] text-[14px] leading-snug text-ink-2">{t.shortDescription}</span>
                      </span>
                      <span className="meta whitespace-nowrap text-ink-3">
                        {readingTime(t)} min · {t.difficultyLevel} · {degree(t.slug)} links
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
    </PageFall>
  );
}
