import { IconArrowDownRight, IconArrowRight, IconArrowUpRight } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { RandomLink } from "@/components/RandomLink";
import { PageFall } from "@/components/PageFall";
import { Fragment, ViewTransition } from "react";
import { DepthGauge } from "@/components/DepthGauge";
import { GridSection } from "@/components/GridSection";
import { MapPreview } from "@/components/map/MapPreview";
import { LivePulse } from "@/components/LivePulse";
import { Ticker } from "@/components/Ticker";
import { CategoryCard, type CategoryCardData } from "@/components/CategoryCard";
import type { CategoryId } from "@/content/types";
import {
  getCategories,
  getCategory,
  getEdges,
  getGraph,
  getPublishedTopics,
  getTopic,
  getTopicsByCategory,
  readingTime,
} from "@/lib/content";
import { relationLabel } from "@/lib/relations";
import { pageMeta, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

const home = pageMeta({ title: SITE_NAME, description: SITE_DESCRIPTION, path: "/" });
export const metadata: Metadata = { ...home, title: { absolute: SITE_NAME } };

/** A real chain through the content graph. Each step must be an existing relationship. */
const DEMO_TRAIL = [
  "pizza-transaction",
  "bitcoin-transaction",
  "utxos",
  "lightning-channels",
  "lightning-invoice",
  "sha-256",
  "proof-of-work",
];

function trailSteps() {
  const edges = getEdges();
  return DEMO_TRAIL.map((slug, i) => {
    const topic = getTopic(slug);
    if (!topic) throw new Error(`Demo trail: unknown topic ${slug}`);
    if (i === 0) return { topic, via: null as string | null };
    const prev = DEMO_TRAIL[i - 1];
    const e = edges.find((e) => (e.from === prev && e.to === slug) || (e.from === slug && e.to === prev));
    if (!e) throw new Error(`Demo trail: no relationship between ${prev} and ${slug}`);
    return { topic, via: relationLabel(e.type, e.from === prev) };
  });
}

/** Card data for one category: its topics, the links between them, and how many links leave it. */
function categoryCard(id: CategoryId, edges: { from: string; to: string }[]): CategoryCardData {
  const cat = getCategory(id);
  const topics = getTopicsByCategory(id);
  const index = new Map(topics.map((t, i) => [t.slug, i]));
  const links: [number, number][] = [];
  const external = new Map<string, number>();
  for (const e of edges) {
    const a = index.get(e.from);
    const b = index.get(e.to);
    if (a !== undefined && b !== undefined) links.push([a, b]);
    else if (a !== undefined) external.set(e.from, (external.get(e.from) ?? 0) + 1);
    else if (b !== undefined) external.set(e.to, (external.get(e.to) ?? 0) + 1);
  }
  return {
    id,
    name: cat.name,
    glyph: cat.glyph,
    description: cat.description,
    topics: topics.map((t) => ({ slug: t.slug, title: t.title, external: external.get(t.slug) ?? 0 })),
    links,
  };
}

export default function Home() {
  const categories = getCategories();
  const { nodes, edges } = getGraph();
  const steps = trailSteps();
  const genesis = getTopic("genesis-block")!;
  const pow = getTopic("proof-of-work")!;
  const anon = getTopic("is-bitcoin-anonymous")!;
  const live = ["blockchain", "proof-of-work", "mining-difficulty"].map((s) => getTopic(s)!);

  return (
    <PageFall>
      {/* The page is one connected grid: sections touch and share their lines, and a ruler runs down the margin. */}
      <div className="relative isolate">
        <DepthGauge />
        {/* ================================ Hero ================================ */}
        {/* One message, one action, one image. Everything else lives in the sections below. */}
        <section className="frame grid lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-12">
          <div className="px-4 py-12 md:px-8 md:py-20 lg:col-span-6 lg:self-center lg:py-10">
            <h1 className="display settle text-[clamp(2.75rem,7vw,6.75rem)] leading-[1]">
              Where do you want to fall?
            </h1>
            <p className="settle-2 mt-8 max-w-[34ch] font-sans text-[1.375rem] leading-[1.4] text-ink-2 md:text-[1.625rem]">
              Explore Bitcoin through the ideas, people, technology and stories that make it fascinating.
            </p>
            <div className="settle-3 mt-10 flex flex-wrap gap-3">
              <RandomLink className="press group flex items-center gap-2.5 whitespace-nowrap bg-ink px-4 py-2.5 font-mono text-[14px] font-bold uppercase text-paper bloom">
                Fall in <IconArrowDownRight className="arrow" />
              </RandomLink>
              <Link href="/map" className="press group flex items-center gap-2.5 whitespace-nowrap border border-rule px-4 py-2.5 font-mono text-[14px] font-bold uppercase bloom flat">
                Open the map <IconArrowUpRight className="arrow" />
              </Link>
            </div>
          </div>

          <div className="settle-2 border-t border-rule lg:col-span-6 lg:border-l lg:border-t-0">
            <MapPreview nodes={nodes} edges={edges} categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
          </div>
        </section>

        <Ticker topics={getPublishedTopics().map((t) => ({ slug: t.slug, title: t.title }))} />

        {/* ============================== Ways in ============================== */}
        <GridSection
          id="ways"
          label="Ways in"
          title={
            <span className="fall-sentence">
              <span className="text-ink-3">Fall into </span>
              {categories.map((c, i) => (
                <Fragment key={c.id}>
                  <Link href={`/topics#${c.id}`} className="text-ink transition-colors duration-200 hover:text-accent focus-visible:text-accent">
                    {c.phrase}
                  </Link>
                  <span className="text-ink-3">
                    {i < categories.length - 2 ? ", " : i === categories.length - 2 ? " or " : "."}
                  </span>
                </Fragment>
              ))}
            </span>
          }
          aside={
            <Link href="/topics" className="group flex flex-1 flex-col justify-between gap-6 px-4 py-6 transition-colors hover:bg-paper-2 md:p-8">
              <span className="flex items-baseline gap-3">
                <span className="display text-[clamp(2.75rem,5vw,4.5rem)] leading-none">{nodes.length}</span>
                <span className="meta text-ink-3">topics</span>
              </span>
              <span className="flex items-center justify-between gap-4 font-mono text-[14px] font-bold uppercase group-hover:text-accent">
                The full index <IconArrowRight className="arrow" />
              </span>
            </Link>
          }
        >
          <div className="cells sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <CategoryCard key={c.id} data={categoryCard(c.id, edges)} />
            ))}
          </div>
        </GridSection>

        {/* ========================= Featured discoveries ========================= */}
        <GridSection id="start" label="Featured" title="Start with a question">
          <div className="cells lg:grid-cols-12">
            {/* Feature: the genesis block as an artefact, black in both themes. */}
            <Link
              href={`/topics/${genesis.slug}`}
              className="group relative flex min-h-[28rem] flex-col justify-between overflow-hidden bg-[#141414] px-4 py-6 text-[#ececec] md:p-8 lg:col-span-7 lg:row-span-2"
            >
              <span className="meta relative text-[#ececec]/60">History · {readingTime(genesis)} min</span>
              {/* Decorative: the genesis headline's raw bytes, drawn as SVG so it stays out of the reading order. */}
              <svg aria-hidden="true" className="pointer-events-none absolute -right-6 top-16 w-[20rem] md:w-[24rem]" viewBox="0 0 260 130">
                {["5468652054696d6573203033", "2f4a616e2f32303039204368", "616e63656c6c6f72206f6e20", "6272696e6b206f6620736563", "6f6e64206261696c6f757420", "666f722062616e6b73"].map((l, i) => (
                  <text key={l} x="0" y={14 + i * 20} className="font-sans tabular-nums" fontSize="12.5" fill="#ececec" fillOpacity="0.1">{l}</text>
                ))}
              </svg>
              <span className="relative">
                <span className="block max-w-[22ch] font-sans text-[1.5rem] italic leading-snug text-[#ff8a5c] md:text-[1.875rem]">
                  “Chancellor on brink of second bailout for banks”
                </span>
                <span className="display mt-6 block max-w-[16ch] text-[2.25rem] leading-[1] md:text-[3.25rem]">
                  What was hidden in Bitcoin's first block?
                </span>
                <span className="mt-6 flex items-center gap-2 text-[15px] text-[#ececec]/80">
                  {genesis.title} <IconArrowRight className="arrow" />
                </span>
              </span>
            </Link>

            {/* Interactive hook */}
            <Link href={`/topics/${pow.slug}`} className="group flex flex-col justify-between gap-10 bg-paper px-4 py-6 transition-colors hover:bg-paper-2 md:p-8 lg:col-span-5">
              <span className="meta text-ink-3">Mining · interactive</span>
              <span>
                <span className="block font-sans tabular-nums text-[15px] text-ink-3">
                  <span className="bg-accent px-0.5 text-on-accent">000</span>4f1c9e…
                </span>
                <span className="display mt-4 block text-[1.75rem] leading-[1.05] md:text-[2.25rem]">
                  Mine a block in your browser.
                </span>
                <span className="mt-3 flex items-center gap-2 text-[15px] text-ink-2">
                  {pow.title} <IconArrowRight className="arrow" />
                </span>
              </span>
            </Link>

            {/* A question that unsettles an assumption */}
            <Link href={`/topics/${anon.slug}`} className="group flex flex-col justify-between gap-10 bg-accent px-4 py-6 text-on-accent md:p-8 lg:col-span-5">
              <span className="meta">Privacy · {readingTime(anon)} min</span>
              <span>
                <span className="display block text-[1.75rem] leading-[1.05] md:text-[2.25rem]">
                  Every payment is public. So why do people call it anonymous?
                </span>
                <span className="mt-3 flex items-center gap-2 text-[15px]">
                  {anon.title} <IconArrowRight className="arrow" />
                </span>
              </span>
            </Link>
          </div>
        </GridSection>

        {/* ============================== Right now ============================== */}
        <GridSection id="now" label="Right now" title="The network is running while you read.">
          <div className="grid lg:grid-cols-12">
            <div className="min-w-0 px-4 py-8 md:p-8 lg:col-span-8">
              <LivePulse />
            </div>
            <div className="flex flex-col border-t border-rule lg:col-span-4 lg:border-l lg:border-t-0">
              <p className="meta px-4 py-4 text-ink-3 md:px-8">What you're looking at</p>
              <ul className="flex flex-1 flex-col">
                {live.map((t) => (
                  <li key={t.slug} className="flex flex-1 border-t border-rule">
                    <Link href={`/topics/${t.slug}`} className="group flex flex-1 flex-col justify-center px-4 py-5 transition-colors hover:bg-paper-2 md:px-8">
                      <span className="flex items-center gap-2 text-[17px] font-medium transition-colors group-hover:text-accent">
                        {t.title} <IconArrowRight className="arrow text-ink-3 group-hover:text-accent" />
                      </span>
                      <span className="mt-1 block text-[14px] leading-relaxed text-ink-2">{t.shortDescription}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </GridSection>

        {/* ======================= One question leads to another ======================= */}
        <GridSection
          id="trail"
          label="A path through"
          title={
            <>
              You arrive curious about one thing.
              <span className="text-ink-3"> You leave knowing ten things you didn't know you wanted to know.</span>
            </>
          }
          aside={
            <div className="flex h-full flex-col">
              <p className="my-auto max-w-[44ch] text-pretty px-4 py-8 text-[16px] leading-relaxed text-ink-2 md:px-8">
                One real path through the collection: from a pizza order in 2010 to the puzzle that secures the whole network.
              </p>
              <dl className="grid grid-cols-3 border-t border-rule">
                {[
                  ["Steps", String(steps.length)],
                  ["Reading", `${steps.reduce((m, s) => m + readingTime(s.topic), 0)} min`],
                  ["Categories", String(new Set(steps.map((s) => s.topic.category)).size)],
                ].map(([k, v]) => (
                  <div key={k} className="border-l border-rule px-4 py-4 first:border-l-0 md:first:pl-8">
                    <dt className="meta text-ink-3">{k}</dt>
                    <dd className="display mt-1 text-[1.5rem]">{v}</dd>
                  </div>
                ))}
              </dl>
              <Link
                href={`/topics/${steps[0].topic.slug}`}
                className="group bloom flex items-center justify-between gap-3 border-t border-rule px-4 py-5 font-mono text-[14px] font-bold uppercase md:px-8"
              >
                Start the path <IconArrowRight className="arrow" />
              </Link>
            </div>
          }
        >
          {/* A staircase: each step falls a little further in, and runs out to the frame. */}
          <ol className="overflow-hidden pb-10 pl-4 md:pb-14 md:pl-8">
            {steps.map((s, i) => (
              <li key={s.topic.slug} className="step-indent" style={{ ["--i" as string]: i }}>
                {s.via && (
                  <p className="flex items-center gap-2 py-2 pl-1" aria-label={`which is ${s.via.toLowerCase()}`}>
                    <span aria-hidden="true" className="h-5 w-px bg-accent" />
                    <span className="meta text-accent">{s.via.toLowerCase()}</span>
                  </p>
                )}
                <Link href={`/topics/${s.topic.slug}`} className={`group flex items-baseline gap-4 border-rule py-3 pr-4 md:gap-6 md:pr-8 ${i === 0 ? "pt-6" : "border-t"}`}>
                  <span className="meta w-6 shrink-0 text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  <ViewTransition name={`title-${s.topic.slug}`} share="title-morph" default="none">
                    <span className="display text-[1.25rem] leading-[1.1] transition-colors group-hover:text-accent sm:leading-[1.05] md:text-[1.625rem]">
                      {s.topic.title}
                    </span>
                  </ViewTransition>
                  <IconArrowRight className="arrow ml-auto hidden text-xl text-ink-3 group-hover:text-accent sm:inline" />
                </Link>
              </li>
            ))}
          </ol>
        </GridSection>

        {/* ================================ Close ================================ */}
        {/* A solid orange block, edge to edge: the one loud moment at the end of the page. */}
        <section aria-labelledby="anywhere" className="block-accent border-t border-rule">
          <div className="mx-auto flex max-w-[1400px] flex-col items-start gap-10 px-4 py-16 md:flex-row md:items-end md:justify-between md:px-8 md:py-24">
            <h2 id="anywhere" className="display max-w-[16ch] text-[clamp(2.25rem,5.5vw,4.75rem)] leading-[0.98]">
              Not sure where to begin? Let chance decide.
            </h2>
            <div className="flex flex-wrap gap-4 md:shrink-0">
              <RandomLink className="press group flex items-center gap-2.5 whitespace-nowrap border border-rule bg-on-accent px-4 py-2.5 font-mono text-[14px] font-bold uppercase text-accent bloom">
                Fall in <IconArrowDownRight className="arrow" />
              </RandomLink>
              <Link href="/play" className="press group flex items-center gap-2.5 whitespace-nowrap border border-rule px-4 py-2.5 font-mono text-[14px] font-bold uppercase bloom flat">
                Find the thread <IconArrowRight className="arrow" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PageFall>
  );
}
