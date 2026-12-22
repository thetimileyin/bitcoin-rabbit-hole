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

/** Column widths shared by the table's heading row and every topic row, so the lines run straight down the page. */
const COLS = "md:grid-cols-[4.75rem_minmax(0,1fr)_5rem_7.5rem_4.5rem_3.5rem] lg:grid-cols-[3.5rem_minmax(0,1fr)_5rem_7.5rem_4.5rem_3.5rem]";

export default function TopicsIndex() {
  // Topics are numbered straight through, so a number stands for a place in the whole index.
  let count = 0;
  const groups = getCategories().map((category) => {
    const topics = getTopicsByCategory(category.id);
    const start = count;
    count += topics.length;
    return { category, topics, start, trial: tryFor(category.id) };
  });

  return (
    <PageFall>
      <div className="frame frame-end">
        <header className="px-4 py-12 md:px-8 md:py-16">
          <h1 className="display settle text-[clamp(2.25rem,6vw,5.25rem)]">The index</h1>
          <p className="settle-2 mt-6 max-w-[48ch] font-sans text-[1.375rem] leading-[1.45] text-ink-2">
            Every topic, grouped by category. There is no correct order. Start wherever you are curious, or look up a single word in the{" "}
            <Link href="/glossary" className="topic-link">glossary</Link>.
          </p>
        </header>

        <nav aria-label="Jump to category" className="cells grid-cols-2 border-y border-rule md:grid-cols-4 xl:grid-cols-8">
          {groups.map(({ category: c, topics }) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className="flex items-baseline justify-between gap-3 bg-paper px-4 py-4 text-[14px] font-medium leading-snug transition-colors hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper md:flex-col md:items-start md:first:pl-8 md:max-xl:[&:nth-child(5)]:pl-8"
            >
              {c.name}
              <span className="meta opacity-70">
                {topics.length}
                <span className="sr-only"> topics</span>
              </span>
            </a>
          ))}
        </nav>

        {/* Column headings: they stay under the site header while the table scrolls. */}
        <div aria-hidden="true" className="meta sticky top-16 z-20 hidden border-b border-rule bg-paper text-ink-3 md:block lg:grid lg:grid-cols-12">
          <span className="hidden px-8 py-3 lg:col-span-4 lg:block">Category</span>
          <div className={`grid lg:col-span-8 lg:border-l lg:border-rule ${COLS}`}>
            {["No.", "Topic", "Read", "Level", "Links", ""].map((h, i) => (
              <span key={i} className={`py-3 ${i === 0 ? "pl-8 lg:pl-4" : "border-l border-rule px-4"}`}>
                {h}
              </span>
            ))}
          </div>
        </div>

        {groups.map(({ category: c, topics, start, trial }) => (
          <section
            key={c.id}
            id={c.id}
            aria-labelledby={`h-${c.id}`}
            className="grid -scroll-mt-4 border-t border-rule first-of-type:border-t-0 md:scroll-mt-[1.5rem] lg:grid-cols-12"
          >
            <div className="flex flex-col lg:col-span-4">
              {/* The name keeps you company down a long list. */}
              <div className="flex-1">
                <div className="px-4 py-8 md:px-8 lg:sticky lg:top-[6.5rem]">
                  <h2 id={`h-${c.id}`} className="display text-[1.875rem] leading-[1.05] md:text-[2.375rem]">
                    {c.name}
                  </h2>
                  <p className="mt-3 max-w-[36ch] text-[15px] leading-relaxed text-ink-2">{c.description}</p>
                </div>
              </div>
              {trial && (
                <Link
                  href={`/topics/${trial.topic}#fig-${trial.figure}`}
                  className="group flex items-center gap-3 border-t border-rule px-4 py-5 text-[15px] font-medium transition-colors hover:bg-paper-2 hover:text-accent md:px-8"
                >
                  <span className="meta text-accent">Try it</span>
                  {trial.label}
                  <IconArrowRight className="arrow ml-auto" />
                </Link>
              )}
            </div>

            <ul className="flex flex-col border-t border-rule lg:col-span-8 lg:border-l lg:border-t-0">
              {topics.length === 0 && <li className="px-4 py-8 text-ink-3 md:px-8">Topics for this category are on their way.</li>}
              {topics.map((t, i) => (
                <li key={t.slug} className="flex flex-1 border-t border-rule first:border-t-0">
                  <Link
                    href={`/topics/${t.slug}`}
                    className={`group grid flex-1 grid-cols-[2.75rem_minmax(0,1fr)] transition-colors hover:bg-paper-2 focus-visible:bg-paper-2 ${COLS}`}
                  >
                    <span className="meta py-5 pl-4 leading-[1.75rem] text-ink-3 md:pl-8 lg:pl-4">{String(start + i + 1).padStart(2, "0")}</span>
                    <span className="py-5 pl-2 pr-4 md:border-l md:border-rule md:px-4">
                      <ViewTransition name={`title-${t.slug}`} share="title-morph" default="none">
                        <span className="inline-block text-[1.25rem] font-semibold leading-[1.75rem] tracking-[-0.02em] transition-colors group-hover:text-accent md:text-[1.375rem]">
                          {t.title}
                        </span>
                      </ViewTransition>
                      <span className="mt-1 block max-w-[60ch] text-[14px] leading-snug text-ink-2">{t.shortDescription}</span>
                      <span className="meta mt-3 block text-ink-3 md:hidden">
                        {readingTime(t)} min · {t.difficultyLevel} · {degree(t.slug)} links
                      </span>
                    </span>
                    {[
                      [`${readingTime(t)} min`, ""],
                      [t.difficultyLevel, ""],
                      [String(degree(t.slug)), " links"],
                    ].map(([v, unit]) => (
                      <span key={v + unit} className="meta hidden border-l border-rule px-4 py-5 leading-[1.75rem] text-ink-3 md:block">
                        {v}
                        {unit && <span className="sr-only">{unit}</span>}
                      </span>
                    ))}
                    <span className="hidden justify-center border-l border-rule py-5 leading-[1.75rem] md:flex">
                      <IconArrowRight className="arrow mt-1.5 text-ink-3 group-hover:text-accent" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageFall>
  );
}
