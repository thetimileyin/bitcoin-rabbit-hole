import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Blocks } from "@/components/Blocks";
import { FigureFrame } from "@/components/figures/Frame";
import { FIGURES, INK_FIGURES, INTERACTIVE_FIGURES } from "@/components/figures";
import { RandomArrival } from "@/components/RandomArrival";
import { RichText } from "@/components/RichText";
import { TrailBreadcrumb, TrailRecorder } from "@/components/Trail";
import { ConnectionsList, FallFurther, TopicFallback } from "@/components/TopicParts";
import {
  getCategory,
  getConnections,
  getPublishedTopics,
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

  return (
    <article className="mx-auto max-w-[1400px] px-4 md:px-8">
      <TrailRecorder slug={slug} />

      <div className="pt-6">
        <TrailBreadcrumb current={slug} titles={titles} />
      </div>

      {/* ------------------------------- Header ------------------------------- */}
      <header className="grid gap-10 pt-10 md:pt-16 lg:grid-cols-12">
        <div className={Hero && heroWide ? "lg:col-span-10" : "lg:col-span-8"}>
          <Suspense fallback={null}>
            <RandomArrival />
          </Suspense>
          <Link href={`/topics#${category.id}`} className="kicker settle inline-flex min-h-8 items-center text-accent hover:underline">
            {category.name}
          </Link>
          <h1 className="display settle mt-4 text-[clamp(2.5rem,7.2vw,6.25rem)] leading-[0.95]">
            {topic.title}
          </h1>
          <p className="settle-2 mt-8 max-w-[44ch] font-serif text-[1.375rem] leading-[1.45] text-ink-2 md:text-[1.625rem]">
            <RichText text={topic.introduction} />
          </p>
          <dl className="settle-3 mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-rule pt-4">
            <Meta label="Reading" value={`${minutes} min`} />
            <Meta label="Level" value={topic.difficultyLevel} />
            <Meta label="Connections" value={String(connections.length)} />
            <div>
              <dt className="sr-only">Map</dt>
              <dd>
                <Link href={`/map?focus=${slug}`} className="group meta inline-flex min-h-8 items-center gap-1.5 text-ink hover:text-accent">
                  See it on the map <span aria-hidden="true" className="arrow">↗</span>
                </Link>
              </dd>
            </div>
          </dl>
        </div>

        {!Hero && (
          <div className="settle-2 hidden lg:col-span-3 lg:col-start-10 lg:block">
            <TopicFallback topic={topic} category={category} />
          </div>
        )}
      </header>

      {/* ----------------------------- Hero figure ----------------------------- */}
      {Hero && topic.image && heroWide && (
        <div className="settle-3 mt-14 md:mt-20">
          <FigureFrame
            caption={topic.image.alt}
            tone={INK_FIGURES.has(topic.image.figure) ? "ink" : "plain"}
            label={INTERACTIVE_FIGURES.has(topic.image.figure) ? "Try it" : "Fig."}
          >
            <Hero />
          </FigureFrame>
        </div>
      )}

      {/* --------------------------- Body and rail --------------------------- */}
      <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12">
        {/* Mobile and tablet: connections appear early, as a compact list. */}
        <section aria-labelledby="conn-mobile" className="lg:hidden">
          <h2 id="conn-mobile" className="text-lg font-semibold tracking-[-0.02em]">
            Connected to
          </h2>
          <div className="mt-4">
            <ConnectionsList connections={connections} compact />
          </div>
        </section>

        <div className="min-w-0 lg:col-span-7 lg:col-start-2">
          {Hero && topic.image && !heroWide && (
            <div className="mb-10">
              <FigureFrame caption={topic.image.alt} label={INTERACTIVE_FIGURES.has(topic.image.figure) ? "Try it" : "Fig."}>
                <Hero />
              </FigureFrame>
            </div>
          )}

          <Blocks blocks={topic.content} />

          {/* Curiosity */}
          <aside aria-labelledby="fact" className="mt-16 bg-ink p-6 text-paper md:-mx-8 md:p-10">
            <h2 id="fact" className="meta text-paper/70">Worth knowing</h2>
            <p className="mt-4 font-serif text-[1.5rem] leading-snug md:text-[1.875rem]">
              <RichText text={topic.interestingFact.text} />
            </p>
            {topic.interestingFact.source && (
              <a
                href={topic.interestingFact.source.url}
                target="_blank"
                rel="noreferrer"
                className="meta mt-5 inline-block text-paper/70 underline decoration-paper/30 underline-offset-4 hover:text-paper"
              >
                {topic.interestingFact.source.publisher} ↗
              </a>
            )}
          </aside>
        </div>

        <aside aria-labelledby="conn-desktop" className="hidden lg:col-span-3 lg:col-start-10 lg:block">
          <div className="sticky top-24">
            <h2 id="conn-desktop" className="text-lg font-semibold tracking-[-0.02em]">
              Connected to
            </h2>
            <div className="mt-5">
              <ConnectionsList connections={connections} />
            </div>
            <Link
              href={`/map?focus=${slug}`}
              className="press group mt-8 flex items-center justify-between border border-ink px-4 py-3 text-[15px] font-medium hover:bg-ink hover:text-paper"
            >
              Open the map here <span aria-hidden="true" className="arrow">↗</span>
            </Link>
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
            <Link href={`/map?focus=${slug}`} className="press group border border-ink px-4 py-3 text-[15px] hover:bg-paper-3">
              Explore on the map <span aria-hidden="true" className="arrow">↗</span>
            </Link>
            <Link href="/random" className="press group bg-ink px-4 py-3 text-[15px] text-paper hover:bg-accent hover:text-on-accent">
              Somewhere else entirely <span aria-hidden="true" className="arrow">↘</span>
            </Link>
          </div>
        </div>
        <div className="mt-10">
          <FallFurther suggestions={next} />
        </div>
      </section>

      {/* -------------------------------- Sources -------------------------------- */}
      <section aria-labelledby="sources" className="mt-24 grid gap-6 lg:grid-cols-12">
        <h2 id="sources" className="meta text-ink-3 lg:col-span-2">Sources</h2>
        <ol className="space-y-3 lg:col-span-8">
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
    </article>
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
