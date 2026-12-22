import { IconArrowDownRight, IconArrowUpRight } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/site";
import { Suspense, ViewTransition } from "react";
import { Blocks } from "@/components/Blocks";
import { Figure } from "@/components/figures/Figure";
import { RandomArrival } from "@/components/RandomArrival";
import { PathBar, PathMark } from "@/components/StartPath";
import { PATH_DOORS, START_PATH } from "@/lib/path";
import { DecodeTitle } from "@/components/DecodeTitle";
import { LessonToggle, ReadFullLesson } from "@/components/LessonMode";
import { RandomLink } from "@/components/RandomLink";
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
  return pageMeta({ title: topic.title, description: topic.shortDescription, path: `/topics/${topic.slug}`, article: true });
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
  const fig = topic.image;
  const tldr = topic.tldr;
  const tldrMinutes = tldr ? Math.max(1, Math.round(tldr.join(" ").split(/\s+/).length / 200)) : 0;

  return (
    <ViewTransition key={slug} enter="fall" exit="fall" default="none">
      <article data-has-tldr={tldr ? "" : undefined} className="overflow-x-clip">
        <div className="read-progress" aria-hidden="true" />
        <TrailRecorder slug={slug} />
        <PathMark slug={slug} />

        {/*
          One connected grid. Wide screens: the headline and then the lesson run down the left; the figure,
          the small map and the connections run down the right. Phones: headline, figure, lesson, connections.
          The grid stays around the lesson: inside the reading column nothing is boxed in.
        */}
        <div className="frame frame-end">
          {/* The strip: the category, where you came from, and (if relevant) that chance brought you here. */}
          <div data-stay="" className="flex flex-wrap items-stretch border-b border-rule">
            <Link
              href={`/topics#${category.id}`}
              className="kicker flex min-h-12 shrink-0 items-center gap-2 border-r border-rule px-4 text-accent transition-colors hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper md:px-8"
            >
              <span aria-hidden="true" className="font-sans tabular-nums">{category.glyph}</span>
              {category.name}
            </Link>
            <div className="flex min-w-0 flex-1 items-center px-4 md:px-6">
              <TrailBreadcrumb current={slug} titles={titles} />
            </div>
            <div className="hidden min-h-12 basis-full items-center border-t border-rule px-4 has-[p]:flex md:basis-auto md:border-l md:border-t-0 md:px-8">
              <Suspense fallback={null}>
                <RandomArrival />
              </Suspense>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
            <header className="cat-ink relative isolate row-start-1 flex min-w-0 flex-col lg:col-[1/span_7]" data-cat={topic.category}>
              {/* The category's own paper, behind the headline. */}
              <div aria-hidden="true" data-stay="" className="cat-header pointer-events-none absolute inset-0 -z-10" data-cat={topic.category} />
              <div className="px-4 pb-10 pt-12 md:px-8 md:pb-14 md:pt-20">
                <ViewTransition name={`title-${slug}`} share="title-morph" default="none">
                  <h1 className="display settle max-w-[20ch] text-[clamp(2.125rem,6vw,4.25rem)] leading-[1] xl:text-[4.5rem]">
                    <Suspense fallback={<span className="redact">{topic.title}</span>}>
                      <DecodeTitle title={topic.title} className="redact" />
                    </Suspense>
                  </h1>
                </ViewTransition>
                <p className="settle-2 mt-8 max-w-[38ch] text-pretty font-sans text-[1.3125rem] leading-[1.35] tracking-[-0.01em] text-ink md:mt-10 md:text-[1.875rem] md:leading-[1.32]">
                  {topic.shortDescription}
                </p>
              </div>
              <dl className="settle-2 grid grid-cols-3 border-t border-rule">
                {/* With a TL;DR, the switch below shows both reading times. */}
                {tldr ? <Meta label="Links" value={String(connections.length)} /> : <Meta label="Reading" value={`${minutes} min`} />}
                <Meta label="Level" value={topic.difficultyLevel} />
                <Meta label="Sources" value={String(topic.sources.length)} />
              </dl>
            </header>

            {/* --------------------------- Body --------------------------- */}
            <div className="row-start-3 flex min-w-0 flex-col border-t border-rule lg:col-[1/span_7] lg:row-start-2">
              {tldr && <LessonToggle minutes={minutes} tldrMinutes={tldrMinutes} />}
              {(START_PATH as readonly string[]).includes(slug) && (
                <Suspense fallback={null}>
                  <PathBar
                    slug={slug}
                    stops={START_PATH.map((s) => ({ slug: s, title: getTopic(s)!.title }))}
                    doors={PATH_DOORS.map((s) => ({ slug: s, title: getTopic(s)!.shortTitle }))}
                  />
                </Suspense>
              )}
              <div className="px-4 pb-14 pt-8 md:px-8 md:pb-20 md:pt-12">
                <div id="lesson" className="lesson-full scroll-mt-24">
                  <Blocks intro={topic.introduction} blocks={topic.content} />
                </div>
                {tldr && (
                  <section aria-label="TL;DR" className="lesson-tldr">
                    <p className="kicker text-ink-3">The short version</p>
                    <ol className="mt-6 space-y-6">
                      {tldr.map((point, i) => (
                        <li key={i} className="grid grid-cols-[2.25rem_1fr] gap-1 border-t border-rule pt-5">
                          <span aria-hidden="true" className="pt-[0.3em] font-sans tabular-nums text-[13px] text-accent">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <p className="text-pretty font-sans text-[1.25rem] leading-[1.45] tracking-[-0.01em] md:text-[1.375rem]">
                            <RichText text={point} />
                          </p>
                        </li>
                      ))}
                    </ol>
                    <ReadFullLesson />
                  </section>
                )}
              </div>

              {/* Curiosity */}
              <aside aria-labelledby="fact" className="relative overflow-hidden bg-ink px-4 py-10 text-paper md:px-8 md:py-12">
                <span aria-hidden="true" className="display pointer-events-none absolute -right-3 -top-7 select-none text-[7rem] leading-none text-paper/[0.07] sm:-right-4 sm:-top-10 sm:text-[11rem]">
                  {category.glyph}
                </span>
                <h2 id="fact" className="meta relative text-paper/70">Worth knowing</h2>
                <p className="relative mt-4 max-w-[40ch] pr-16 font-sans text-[1.5rem] leading-snug md:pr-28 md:text-[1.875rem]">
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

            {/* The right column: the figure, then this topic's place in the web. On phones these split around the lesson. */}
            <div data-pass="" className="contents lg:col-[8/span_5] lg:row-[1/3] lg:flex lg:min-w-0 lg:flex-col lg:border-l lg:border-rule">
              {fig && (
                <div className="lesson-figure settle-3 row-start-2 min-w-0 border-t border-rule lg:border-b lg:border-t-0">
                  <Figure id={fig.figure} caption={fig.alt} cell />
                </div>
              )}
              <aside aria-labelledby="conn" className="row-start-4 flex min-w-0 flex-1 flex-col border-t border-rule lg:border-t-0">
                <TopicConstellation topic={topic} connections={connections} />
                <div className="border-t border-rule lg:sticky lg:top-16">
                  <h2 id="conn" className="display px-4 pb-4 pt-6 text-[1.25rem] md:px-8">
                    Connected to
                  </h2>
                  <ConnectionsList connections={connections} />
                  <EdgeLegend className="hidden px-8 py-6 lg:block" />
                </div>
              </aside>
            </div>
          </div>

          {/* ----------------------------- Fall further ----------------------------- */}
          <section aria-labelledby="next" className="border-t border-rule">
            <div className="grid lg:grid-cols-12">
              <h2 id="next" className="display px-4 py-10 text-[clamp(1.75rem,4vw,3.25rem)] leading-[1.04] md:px-8 md:py-14 lg:col-span-7">
                Fall further
              </h2>
              <div className="grid border-t border-rule sm:max-lg:grid-cols-2 lg:col-span-5 lg:border-l lg:border-t-0">
                <Link
                  href={`/map?focus=${slug}`}
                  className="group flex items-center justify-between gap-4 px-4 py-5 font-mono text-[14px] font-bold uppercase transition-colors hover:bg-paper-2 hover:text-accent md:px-8"
                >
                  Explore on the map <IconArrowUpRight className="arrow" />
                </Link>
                <RandomLink className="group flex w-full items-center justify-between gap-4 bg-ink px-4 py-5 text-left font-mono text-[14px] font-bold uppercase text-paper transition-colors hover:bg-accent hover:text-on-accent focus-visible:bg-accent focus-visible:text-on-accent md:px-8">
                  Somewhere else entirely <IconArrowDownRight className="arrow" />
                </RandomLink>
              </div>
            </div>
            <div className="border-t border-rule">
              <FallFurther suggestions={next} />
            </div>
          </section>

          {/* ------------------------- Sources and contributions ------------------------- */}
          <section aria-labelledby="sources" className="grid border-t border-rule lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <h2 id="sources" className="display px-4 pb-2 pt-8 text-[clamp(1.375rem,2.4vw,2rem)] leading-[1.08] md:px-8 lg:pb-8">
              Sources
            </h2>
            <ol className="lg:border-l lg:border-rule">
              {topic.sources.map((s, i) => (
                <li key={s.url} className={i > 0 ? "border-t border-rule" : undefined}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-baseline gap-x-4 px-4 py-4 text-[15px] leading-snug transition-colors hover:bg-paper-2 focus-visible:bg-paper-2 md:px-8"
                  >
                    <span className="meta text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="font-medium transition-colors group-hover:text-accent">{s.title}</span>
                      <span className="text-ink-3">, {s.publisher}</span>
                    </span>
                    <IconArrowUpRight className="arrow text-ink-3 group-hover:text-accent" />
                  </a>
                </li>
              ))}
            </ol>
          </section>
          <ImprovePage topic={topic} />
        </div>
      </article>
    </ViewTransition>
  );
}

/** One fact about the lesson, as a cell. */
function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-l border-rule px-4 py-4 first:border-l-0 md:px-6 md:first:pl-8">
      <dt className="meta text-ink-3">{label}</dt>
      <dd className="mt-1 text-[15px] font-medium text-ink">{value}</dd>
    </div>
  );
}
