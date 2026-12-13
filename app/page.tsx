import { IconArrowDownRight, IconArrowRight, IconArrowUpRight } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { RandomLink } from "@/components/RandomLink";
import { PageFall } from "@/components/PageFall";
import { Fragment, ViewTransition } from "react";
import { Section } from "@/components/Section";
import { MapPreview } from "@/components/map/MapPreview";
import { LivePulse } from "@/components/LivePulse";
import { CategoryCard, type CategoryCardData } from "@/components/CategoryCard";
import type { CategoryId } from "@/content/types";
import {
  getCategories,
  getCategory,
  getEdges,
  getGraph,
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
      {/* ================================ Hero ================================ */}
      {/* A poster: the question fills the screen, one action under it. The map has its own section below. */}
      <section className="mx-auto flex max-w-[1400px] flex-col justify-end px-4 pb-16 pt-14 md:px-8 md:pb-20 md:pt-24 lg:min-h-[calc(100dvh-4rem)] lg:pt-16">
        <p className="kicker settle text-accent">
          {nodes.length} topics <span className="text-ink-3">·</span> {edges.length} links
        </p>
        <h1 className="display settle mt-6 text-[clamp(3.5rem,14.3vw,14rem)] leading-[0.9] tracking-[-0.035em]">
          Where do you <br className="hidden sm:inline" />
          want to fall?
        </h1>
        <div className="settle-2 mt-10 flex flex-col gap-10 border-t-[0.5px] border-rule pt-8 md:mt-14 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[34ch] text-pretty font-sans text-[1.375rem] leading-[1.4] text-ink-2 md:text-[1.625rem]">
            Explore Bitcoin through the ideas, people, technology and stories that make it fascinating.
          </p>
          <div className="settle-3 flex flex-wrap items-center gap-x-7 gap-y-4">
            <RandomLink className="press group flex items-center gap-3 whitespace-nowrap bg-ink px-7 py-5 text-[17px] font-medium text-paper bloom">
              Take me somewhere <IconArrowDownRight className="arrow" />
            </RandomLink>
            <Link href="/start" className="group whitespace-nowrap text-[16px] text-ink underline decoration-accent underline-offset-[6px] hover:text-accent">
              New to Bitcoin? Start here <IconArrowRight className="arrow" />
            </Link>
            <Link href="/map" className="group whitespace-nowrap text-[16px] text-ink-2 underline decoration-rule underline-offset-[6px] hover:text-ink hover:decoration-ink">
              or open the map <IconArrowUpRight className="arrow" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============================== Ways in ============================== */}
      <Section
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
          <Link href="/topics" className="group whitespace-nowrap text-[15px] hover:text-accent">
            The full index <IconArrowRight className="arrow" />
          </Link>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => (
            <div key={c.id} className={i === 0 ? "sm:col-span-2" : undefined}>
              <CategoryCard data={categoryCard(c.id, edges)} wide={i === 0} />
            </div>
          ))}
        </div>
      </Section>

      {/* ================================ The map ================================ */}
      <Section
        id="map"
        label="The map"
        title="Every topic, and how they connect."
        aside={
          <Link href="/map" className="group whitespace-nowrap text-[15px] hover:text-accent">
            Open the full map <IconArrowUpRight className="arrow" />
          </Link>
        }
      >
        <div className="mx-auto max-w-[56rem]">
          <MapPreview nodes={nodes} edges={edges} categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
        </div>
      </Section>

      {/* ========================= Featured discoveries ========================= */}
      <Section id="start" label="Featured" title="Start with a question">
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Feature: the genesis block as an artefact. The inset ring keeps its edge visible on a dark page. */}
          <Link
            href={`/topics/${genesis.slug}`}
            className="group relative flex min-h-[28rem] flex-col justify-between overflow-hidden bg-[#141414] p-6 text-[#ececec] ring-[0.5px] ring-inset ring-[#424242] md:p-10 lg:col-span-7 lg:row-span-2"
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
              <span className="mt-6 block max-w-[16ch] text-[2.25rem] font-semibold leading-[1] tracking-[-0.03em] md:text-[3.25rem]">
                What was hidden in Bitcoin's first block?
              </span>
              <span className="mt-6 flex items-center gap-2 text-[15px] text-[#ececec]/80">
                {genesis.title} <IconArrowRight className="arrow" />
              </span>
            </span>
          </Link>

          {/* Interactive hook */}
          <Link href={`/topics/${pow.slug}`} className="group flex flex-col justify-between gap-10 border-[0.5px] border-rule p-6 transition-colors hover:bg-paper-2 md:p-8 lg:col-span-5">
            <span className="meta text-ink-3">Mining · interactive</span>
            <span>
              <span className="block font-sans tabular-nums text-[15px] text-ink-3">
                <span className="bg-accent px-0.5 text-on-accent">000</span>4f1c9e…
              </span>
              <span className="mt-4 block text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[2.25rem]">
                Mine a block in your browser.
              </span>
              <span className="mt-3 flex items-center gap-2 text-[15px] text-ink-2">
                {pow.title} <IconArrowRight className="arrow" />
              </span>
            </span>
          </Link>

          {/* A question that unsettles an assumption */}
          <Link href={`/topics/${anon.slug}`} className="group flex flex-col justify-between gap-10 bg-accent p-6 text-on-accent md:p-8 lg:col-span-5">
            <span className="meta">Privacy · {readingTime(anon)} min</span>
            <span>
              <span className="block text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[2.25rem]">
                Every payment is public. So why do people call it anonymous?
              </span>
              <span className="mt-3 flex items-center gap-2 text-[15px]">
                {anon.title} <IconArrowRight className="arrow" />
              </span>
            </span>
          </Link>
        </div>
      </Section>

      {/* ============================== Right now ============================== */}
      <Section id="now" label="Right now" title="The network is running while you read.">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-8">
            <LivePulse />
          </div>
          <div className="lg:col-span-4 lg:border-l-[0.5px] lg:border-rule lg:pl-8">
            <p className="meta text-ink-3">What you're looking at</p>
            <ul className="mt-3">
              {live.map((t) => (
                <li key={t.slug} className="border-t-[0.5px] border-rule first:border-t-0">
                  <Link href={`/topics/${t.slug}`} className="group block py-4">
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
      </Section>

      {/* ======================= One question leads to another ======================= */}
      <Section
        id="trail"
        label="A path through"
        title={
          <>
            You arrive curious about one thing.
            <span className="text-ink-3"> You leave knowing ten things you didn't know you wanted to know.</span>
          </>
        }
        aside={
          <div className="w-full max-w-[26rem] lg:w-[20rem] xl:w-[24rem]">
            <p className="text-pretty text-[16px] leading-relaxed text-ink-2">
              One real path through the collection: from a pizza order in 2010 to the puzzle that secures the whole network.
            </p>
            <dl className="mt-6 grid grid-cols-3 border-t-[0.5px] border-rule pt-4">
              {[
                ["Steps", String(steps.length)],
                ["Reading", `${steps.reduce((m, s) => m + readingTime(s.topic), 0)} min`],
                ["Categories", String(new Set(steps.map((s) => s.topic.category)).size)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="meta text-ink-3">{k}</dt>
                  <dd className="mt-1 text-[1.5rem] font-semibold tracking-[-0.02em]">{v}</dd>
                </div>
              ))}
            </dl>
            <Link
              href={`/topics/${steps[0].topic.slug}`}
              className="press group mt-6 inline-flex items-center gap-3 bg-ink px-5 py-3 text-[15px] font-medium text-paper bloom"
            >
              Start the path <IconArrowRight className="arrow" />
            </Link>
          </div>
        }
      >
        <div>
          <div>
            {/* A staircase: each step falls a little further in. */}
            <ol>
              {steps.map((s, i) => (
                <li key={s.topic.slug} className="step-indent" style={{ ["--i" as string]: i }}>
                  {s.via && (
                    <p className="flex items-center gap-2 py-2 pl-1" aria-label={`which is ${s.via.toLowerCase()}`}>
                      <span aria-hidden="true" className="h-5 w-px bg-accent" />
                      <span className="meta text-accent">{s.via.toLowerCase()}</span>
                    </p>
                  )}
                  <Link href={`/topics/${s.topic.slug}`} className="group flex items-baseline gap-4 border-t-[0.5px] border-rule py-3 md:gap-6">
                    <span className="meta w-6 shrink-0 text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                    <ViewTransition name={`title-${s.topic.slug}`} share="title-morph" default="none">
                      <span className="display text-[1.25rem] leading-[1.1] transition-colors group-hover:text-accent sm:text-[1.5rem] sm:leading-[1.05] md:text-[2rem]">
                        {s.topic.title}
                      </span>
                    </ViewTransition>
                    <IconArrowRight className="arrow ml-auto hidden text-xl text-ink-3 group-hover:text-accent sm:inline" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      {/* ================================ Close ================================ */}
      <Section
        id="anywhere"
        label="Anywhere"
        title="Not sure where to begin? Let chance decide."
        center
        aside={
          <div className="flex flex-wrap justify-center gap-3">
            <RandomLink className="press group flex items-center gap-3 whitespace-nowrap bg-ink px-6 py-4 text-[16px] font-medium text-paper bloom">
              Take me somewhere <IconArrowDownRight className="arrow" />
            </RandomLink>
            <Link href="/play" className="press group flex items-center gap-3 whitespace-nowrap border-[0.5px] border-rule px-6 py-4 text-[16px] bloom">
              Find the thread <IconArrowRight className="arrow" />
            </Link>
          </div>
        }
      />
    </PageFall>
  );
}
