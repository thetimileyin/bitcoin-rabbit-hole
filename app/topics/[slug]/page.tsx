import { IconArrowDownRight, IconArrowUpRight } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { Blocks } from "@/components/Blocks";
import { FigureFrame } from "@/components/figures/Frame";
import { FIGURES, INK_FIGURES, INTERACTIVE_FIGURES } from "@/components/figures";
import { RandomArrival } from "@/components/RandomArrival";
import { RichText } from "@/components/RichText";
import { TopicConstellation } from "@/components/TopicConstellation";
import { TrailBreadcrumb, TrailRecorder } from "@/components/Trail";
import { ConnectionsList, FallFurther } from "@/components/TopicParts";
import { EdgeLegend } from "@/components/EdgeLegend";
import { TopicQuiz } from "@/components/TopicQuiz";
import { ImprovePage } from "@/components/ImprovePage";
import {
  getCategory,
  getConnections,
  getPublishedTopics,
  getQuiz,
  getTopic,
  readingTime,
  suggestNext,
} from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedTopics().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return {};
  return { title: topic.title, description: topic.shortDescription };
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const category = getCategory(topic.category);
  const connections = getConnections(slug);
  const next = suggestNext(slug, 3);
  const minutes = readingTime(topic);
  const titles = Object.fromEntries(getPublishedTopics().map((t) => [t.slug, t.shortTitle]));
  const Hero = topic.image ? FIGURES[topic.image.figure] : null;
  const heroWide = topic.image?.size !== "inset";
  const figureLabel = topic.image && INTERACTIVE_FIGURES.has(topic.image.figure) ? "Try it" : "Fig.";

  return (
    <ViewTransition key={slug} enter="fall" exit="fall" default="none">
      <article>
        <div className="read-progress" aria-hidden="true" />
        <TrailRecorder slug={slug} />

        {/* ------------------------------- Header ------------------------------- */}
        <div className="cat-header" data-cat={topic.category}>
          <div className="relative mx-auto max-w-[1400px] px-4 pb-12 pt-6 md:px-8 md:pb-16">
            {/* One row: where you came from, and (if relevant) that chance brought you here. */}
            <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <div className="min-w-0 flex-1 basis-[18rem]">
                <TrailBreadcrumb current={slug} titles={titles} />
              </div>
              <Suspense fallback={null}>
                <RandomArrival />
              </Suspense>
            </div>

            <header className="grid gap-10 pt-10 md:pt-14 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <Link href={`/topics#${category.id}`} className="kicker settle inline-flex min-h-8 items-center gap-2 text-accent hover:underline">
                  <span aria-hidden="true" className="font-mono">{category.glyph}</span>
                  {category.name}
                </Link>
                <ViewTransition name={`title-${slug}`} share="title-morph" default="none">
                  <h1 className="display settle mt-4 text-[clamp(2.5rem,6.4vw,5.75rem)] leading-[0.95]">
                    <span className="redact">{topic.title}</span>
                  </h1>
                </ViewTransition>
                <p className="settle-2 mt-8 max-w-[44ch] font-serif text-[1.375rem] leading-[1.45] text-ink-2 md:text-[1.5rem]">
                  <RichText text={topic.introduction} />
                </p>
                <dl className="settle-3 mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t-[0.5px] border-rule pt-4">
                  <Meta label="Reading" value={`${minutes} min`} />
                  <Meta label="Level" value={topic.difficultyLevel} />
                  <Meta label="Sources" value={String(topic.sources.length)} />
                </dl>
              </div>

              <div className="settle-2 mx-auto w-full max-w-md lg:col-span-5 lg:col-start-8 lg:max-w-none">
                <TopicConstellation topic={topic} connections={connections} />
              </div>
            </header>
          </div>
        </div>

        <div className="mx-auto max-w-[1400px] px-4 md:px-8">
          {/* ----------------------------- Hero figure ----------------------------- */}
          {Hero && topic.image && heroWide && (
            <div className="settle-3 mt-12 md:mt-16">
              <FigureFrame caption={topic.image.alt} tone={INK_FIGURES.has(topic.image.figure) ? "ink" : "plain"} label={figureLabel}>
                <Hero />
              </FigureFrame>
            </div>
          )}

          {/* --------------------------- Body and rail --------------------------- */}
          <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7 lg:col-start-2">
              {Hero && topic.image && !heroWide && (
                <div className="mb-10">
                  <FigureFrame caption={topic.image.alt} label={figureLabel}>
                    <Hero />
                  </FigureFrame>
                </div>
              )}

              <Blocks blocks={topic.content} />

              {/* Curiosity */}
              <aside aria-labelledby="fact" className="relative mt-16 overflow-hidden bg-ink p-6 text-paper md:-mx-8 md:p-10">
                <span aria-hidden="true" className="display pointer-events-none absolute -right-4 -top-10 select-none text-[11rem] leading-none text-paper/[0.07]">
                  {category.glyph}
                </span>
                <h2 id="fact" className="meta relative text-paper/70">Worth knowing</h2>
                <p className="relative mt-4 max-w-[40ch] font-serif text-[1.5rem] leading-snug md:text-[1.875rem]">
                  <RichText text={topic.interestingFact.text} />
                </p>
                {topic.interestingFact.source && (
                  <a
                    href={topic.interestingFact.source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="meta relative mt-5 inline-block text-paper/70 underline decoration-paper/30 underline-offset-4 hover:text-paper"
                  >
                    {topic.interestingFact.source.publisher} <IconArrowUpRight />
                  </a>
                )}
              </aside>

              <TopicQuiz
                slug={slug}
                questions={getQuiz(slug)}
                nextTopic={next[0] && { slug: next[0].topic.slug, title: next[0].topic.title }}
              />
            </div>

            <aside aria-labelledby="conn" className="lg:col-span-3 lg:col-start-10">
              <div className="lg:sticky lg:top-24">
                <h2 id="conn" className="text-lg font-semibold tracking-[-0.02em]">
                  Connected to
                </h2>
                <div className="mt-5">
                  <ConnectionsList connections={connections} />
                </div>
                <EdgeLegend className="mt-6 hidden lg:block" />
              </div>
            </aside>
          </div>

          {/* ----------------------------- Fall further ----------------------------- */}
          <section aria-labelledby="next" className="mt-28 md:mt-36">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="next" className="display text-[clamp(2.25rem,5vw,4rem)]">
                Fall further
              </h2>
              <div className="flex flex-wrap gap-2">
                <Link href={`/map?focus=${slug}`} className="press group border-[0.5px] border-rule px-4 py-3 text-[15px] bloom">
                  Explore on the map <IconArrowUpRight className="arrow" />
                </Link>
                <Link href="/random" className="press group bg-ink px-4 py-3 text-[15px] text-paper bloom">
                  Somewhere else entirely <IconArrowDownRight className="arrow" />
                </Link>
              </div>
            </div>
            <div className="mt-10">
              <FallFurther suggestions={next} />
            </div>
          </section>

          {/* ------------------------- Sources and contributions ------------------------- */}
          <div className="mt-24 grid gap-12 lg:grid-cols-12 lg:gap-y-16">
            <section aria-labelledby="sources" className="lg:col-span-10 lg:col-start-2">
              <h2 id="sources" className="meta text-ink-3">Sources</h2>
              <ol className="mt-4 space-y-3">
                {topic.sources.map((s, i) => (
                  <li key={s.url} className="grid grid-cols-[2rem_1fr] text-[14px] leading-snug">
                    <span className="font-mono text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <a href={s.url} target="_blank" rel="noreferrer" className="topic-link">
                        {s.title}
                      </a>
                      <span className="text-ink-3">, {s.publisher}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
            <div className="lg:col-span-10 lg:col-start-2">
              <ImprovePage topic={topic} />
            </div>
          </div>
        </div>
      </article>
    </ViewTransition>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="meta text-ink-3">{label}</dt>
      <dd className="meta text-ink">{value}</dd>
    </div>
  );
}
