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

        {/* ------------------------------- Header ------------------------------- */}
        {/*
          One grid for the header and the body. Wide screens: the headline and then the lesson run down
          the left, the figure and then the connections down the right, so the lesson starts right under
          the headline and the figure hangs over the edge of the category band. Phones: headline, figure,
          lesson, connections. Everything on the left shares one edge: the trail, the headline, the body.
        */}
        <div className="mx-auto max-w-[1400px] px-4 md:px-8">
          <div className="isolate grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_auto_1fr] lg:gap-x-12 xl:gap-x-16">
            {/* The category band, full bleed: behind the trail and the headline, and on phones the figure too. */}
            <div
              aria-hidden="true"
              data-stay=""
              className={`cat-header pointer-events-none -z-10 col-span-full row-start-1 mx-[calc(50%-50vw)] ${fig ? "row-end-4 lg:row-end-3" : "row-end-3"}`}
              data-cat={topic.category}
            />

            <div className="cat-ink col-span-full row-start-1 pt-6" data-cat={topic.category} data-stay="">
              {/* The corners: where you came from, and (if relevant) that chance brought you here. */}
              <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <div className="min-w-0 flex-1 basis-[18rem]">
                  <TrailBreadcrumb current={slug} titles={titles} />
                </div>
                <Suspense fallback={null}>
                  <RandomArrival />
                </Suspense>
              </div>
            </div>

            <header className={`cat-ink row-start-2 pt-12 md:pt-20 col-span-full ${fig ? "lg:col-[1/span_7] lg:pb-16" : "pb-12 md:pb-16"}`} data-cat={topic.category}>
              <Link href={`/topics#${category.id}`} data-stay="" className="kicker settle inline-flex min-h-8 items-center gap-2 text-accent hover:underline">
                <span aria-hidden="true" className="font-sans tabular-nums">{category.glyph}</span>
                {category.name}
              </Link>
              <ViewTransition name={`title-${slug}`} share="title-morph" default="none">
                <h1
                  className={`display settle mt-4 max-w-[20ch] leading-[1] ${
                    fig ? "text-[clamp(2.125rem,6vw,4.25rem)] xl:text-[4.5rem]" : "text-[clamp(2.125rem,6vw,5.5rem)]"
                  }`}
                >
                  <Suspense fallback={<span className="redact">{topic.title}</span>}>
                    <DecodeTitle title={topic.title} className="redact" />
                  </Suspense>
                </h1>
              </ViewTransition>

              {/* The TL;DR, then the particulars: side by side without a figure, stacked with one. */}
              <div className={`settle-2 mt-10 grid gap-8 border-t-[0.5px] border-rule pt-6 md:mt-14 ${fig ? "lg:mt-12" : "lg:grid-cols-12"}`}>
                <div className={fig ? undefined : "lg:col-span-7"}>
                  {tldr ? <LessonToggle minutes={minutes} tldrMinutes={tldrMinutes} /> : <p className="kicker text-ink-3">TL;DR</p>}
                  <p className="mt-3 max-w-[38ch] text-pretty font-sans text-[1.3125rem] leading-[1.35] tracking-[-0.01em] text-ink md:text-[1.875rem] md:leading-[1.32]">
                    {topic.shortDescription}
                  </p>
                </div>
                <dl
                  className={`flex flex-wrap gap-x-8 gap-y-3 ${
                    fig ? "" : "lg:col-span-4 lg:col-start-9 lg:flex-col lg:items-end lg:gap-y-2 lg:text-right"
                  }`}
                >
                  {/* With a TL;DR, the toggle already shows both reading times. */}
                  {!tldr && <Meta label="Reading" value={`${minutes} min`} />}
                  <Meta label="Level" value={topic.difficultyLevel} />
                  <Meta label="Sources" value={String(topic.sources.length)} />
                </dl>
              </div>
            </header>

            {/* --------------------------- Body --------------------------- */}
            <div className="col-span-full row-start-4 mt-14 min-w-0 md:mt-20 lg:col-[1/span_7] lg:row-start-3">
              {(START_PATH as readonly string[]).includes(slug) && (
                <Suspense fallback={null}>
                  <PathBar
                    slug={slug}
                    stops={START_PATH.map((s) => ({ slug: s, title: getTopic(s)!.title }))}
                    doors={PATH_DOORS.map((s) => ({ slug: s, title: getTopic(s)!.shortTitle }))}
                  />
                </Suspense>
              )}
              <div id="lesson" className="lesson-full scroll-mt-24">
                <Blocks intro={topic.introduction} blocks={topic.content} />
              </div>
              {tldr && (
                <section aria-label="TL;DR" className="lesson-tldr">
                  <p className="kicker text-ink-3">The short version</p>
                  <ol className="mt-6 space-y-6">
                    {tldr.map((point, i) => (
                      <li key={i} className="grid grid-cols-[2.25rem_1fr] gap-1 border-t-[0.5px] border-rule pt-5">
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

              {/* Curiosity */}
              <aside aria-labelledby="fact" className="relative mt-16 overflow-hidden bg-ink p-6 text-paper md:p-10">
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
            <div
              data-pass=""
              className={`contents lg:flex lg:flex-col ${
                fig ? "lg:col-[8/span_5] lg:row-[2/4]" : "lg:col-[9/span_4] lg:row-start-3"
              }`}
            >
              {fig && (
                <div className="lesson-figure cat-ink-narrow settle-3 col-span-full row-start-3 pb-12 pt-12 md:pb-16 md:pt-16 lg:p-0 lg:pt-32" data-cat={topic.category}>
                  <Figure id={fig.figure} caption={fig.alt} />
                </div>
              )}
              <aside aria-labelledby="conn" className={`col-span-full row-start-5 mt-14 md:mt-20 ${fig ? "lg:mt-16" : ""}`}>
              <div className="mx-auto w-full max-w-md lg:max-w-none">
                <TopicConstellation topic={topic} connections={connections} />
              </div>
              <div className="mt-12 lg:sticky lg:top-24">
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
          </div>

          {/* ----------------------------- Fall further ----------------------------- */}
          <section aria-labelledby="next" className="mt-20 md:mt-36">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="next" className="display text-[clamp(1.75rem,4vw,3.25rem)]">
                Fall further
              </h2>
              <div className="flex flex-wrap gap-2">
                <Link href={`/map?focus=${slug}`} className="press group border-[0.5px] border-rule px-4 py-3 text-[15px] bloom">
                  Explore on the map <IconArrowUpRight className="arrow" />
                </Link>
                <RandomLink className="press group bg-ink px-4 py-3 text-[15px] text-paper bloom">
                  Somewhere else entirely <IconArrowDownRight className="arrow" />
                </RandomLink>
              </div>
            </div>
            <div className="mt-10">
              <FallFurther suggestions={next} />
            </div>
          </section>

          {/* ------------------------- Sources and contributions ------------------------- */}
          <div className="mt-16 grid gap-12 md:mt-24 lg:grid-cols-12 lg:gap-y-16">
            <section aria-labelledby="sources" className="lg:col-span-7">
              <h2 id="sources" className="meta text-ink-3">Sources</h2>
              <ol className="mt-4 space-y-3">
                {topic.sources.map((s, i) => (
                  <li key={s.url} className="grid grid-cols-[2rem_1fr] text-[14px] leading-snug">
                    <span className="font-sans tabular-nums text-ink-3">{String(i + 1).padStart(2, "0")}</span>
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
            <div className="lg:col-span-12">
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
