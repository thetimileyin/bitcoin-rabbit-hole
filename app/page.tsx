import Link from "next/link";
import { Fragment } from "react";
import { MapPreview } from "@/components/map/MapPreview";
import {
  getCategories,
  getEdges,
  getGraph,
  getTopic,
  getTopicsByCategory,
  readingTime,
} from "@/lib/content";
import { relationLabel } from "@/lib/relations";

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

export default function Home() {
  const categories = getCategories();
  const { nodes, edges } = getGraph();
  const steps = trailSteps();
  const genesis = getTopic("genesis-block")!;
  const pow = getTopic("proof-of-work")!;
  const anon = getTopic("is-bitcoin-anonymous")!;

  return (
    <>
      {/* ================================ Hero ================================ */}
      <section className="mx-auto grid max-w-[1400px] gap-12 px-4 pb-20 pt-12 md:px-8 md:pt-20 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-12 lg:items-center lg:pb-16 lg:pt-10">
        <div className="lg:col-span-7">
          <h1 className="display settle text-[clamp(3.25rem,9.4vw,8.75rem)] leading-[0.9]">
            Where do you want to fall?
          </h1>
          <p className="settle-2 mt-8 max-w-[34ch] font-serif text-[1.375rem] leading-[1.4] text-ink-2 md:text-[1.625rem]">
            Explore Bitcoin through the ideas, people, technology and stories that make it fascinating.
          </p>

          <p className="fall-sentence settle-3 mt-10 max-w-[30ch] text-[1.5rem] font-medium leading-[1.3] tracking-[-0.02em] md:text-[1.875rem]">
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
          </p>

          <div className="settle-3 mt-10 flex flex-wrap gap-3">
            <Link href="/random" className="press group flex items-center gap-3 bg-ink px-6 py-4 text-[16px] font-medium text-paper hover:bg-accent hover:text-on-accent">
              Take me somewhere <span aria-hidden="true" className="arrow">↘</span>
            </Link>
            <Link href="/map" className="press group flex items-center gap-3 border border-ink px-6 py-4 text-[16px] hover:bg-paper-3">
              Open the map <span aria-hidden="true" className="arrow">↗</span>
            </Link>
          </div>
        </div>

        <div className="settle-2 lg:col-span-5">
          <MapPreview nodes={nodes} edges={edges} categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
        </div>
      </section>

      {/* ========================= Featured discoveries ========================= */}
      <section aria-labelledby="start" className="mx-auto max-w-[1400px] px-4 md:px-8">
        <h2 id="start" className="display border-t border-ink pt-6 text-[clamp(2rem,4.5vw,3.5rem)]">
          Start with a question
        </h2>

        <div className="mt-10 grid gap-4 lg:grid-cols-12">
          {/* Feature: the genesis block as an artefact */}
          <Link
            href={`/topics/${genesis.slug}`}
            className="group relative flex min-h-[28rem] flex-col justify-between overflow-hidden bg-[#161513] p-6 text-[#f2f0ea] md:p-10 lg:col-span-7 lg:row-span-2"
          >
            <span className="meta text-[#f2f0ea]/60">History · {readingTime(genesis)} min</span>
            {/* Decorative: the genesis headline's raw bytes, drawn as SVG so it stays out of the reading order. */}
            <svg aria-hidden="true" className="pointer-events-none absolute -right-6 top-16 w-[20rem] md:w-[24rem]" viewBox="0 0 260 130">
              {["5468652054696d6573203033", "2f4a616e2f32303039204368", "616e63656c6c6f72206f6e20", "6272696e6b206f6620736563", "6f6e64206261696c6f757420", "666f722062616e6b73"].map((l, i) => (
                <text key={l} x="0" y={14 + i * 20} className="font-mono" fontSize="12.5" fill="#f2f0ea" fillOpacity="0.13">{l}</text>
              ))}
            </svg>
            <span className="relative">
              <span className="block max-w-[22ch] font-serif text-[1.5rem] italic leading-snug text-[#ff8a5c] md:text-[1.875rem]">
                “Chancellor on brink of second bailout for banks”
              </span>
              <span className="mt-6 block max-w-[16ch] text-[2.25rem] font-semibold leading-[1] tracking-[-0.03em] md:text-[3.25rem]">
                What was hidden in Bitcoin's first block?
              </span>
              <span className="mt-6 flex items-center gap-2 text-[15px] text-[#f2f0ea]/80">
                {genesis.title} <span aria-hidden="true" className="arrow">→</span>
              </span>
            </span>
          </Link>

          {/* Interactive hook */}
          <Link href={`/topics/${pow.slug}`} className="group flex flex-col justify-between gap-10 border border-ink p-6 transition-colors hover:bg-paper-2 md:p-8 lg:col-span-5">
            <span className="meta text-ink-3">Mining · interactive</span>
            <span>
              <span className="block font-mono text-[15px] text-ink-3">
                <span className="bg-accent px-0.5 text-on-accent">000</span>4f1c9e…
              </span>
              <span className="mt-4 block text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[2.25rem]">
                Mine a block in your browser.
              </span>
              <span className="mt-3 flex items-center gap-2 text-[15px] text-ink-2">
                {pow.title} <span aria-hidden="true" className="arrow">→</span>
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
                {anon.title} <span aria-hidden="true" className="arrow">→</span>
              </span>
            </span>
          </Link>
        </div>
      </section>

      {/* ======================= One question leads to another ======================= */}
      <section aria-labelledby="trail" className="mt-32 md:mt-40">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8">
          <h2 id="trail" className="display max-w-[18ch] text-[clamp(2rem,4.5vw,3.5rem)]">
            You arrive curious about one thing.
            <span className="text-ink-3"> You leave knowing ten things you didn't know you wanted to know.</span>
          </h2>
          <p className="mt-6 max-w-[52ch] text-[16px] leading-relaxed text-ink-2">
            Here is one real path through the collection: from a pizza order in 2010 to the puzzle that secures the whole network, in seven steps.
          </p>
        </div>
        {/* A staircase: each step falls a little further in. */}
        <ol className="mx-auto mt-14 max-w-[1400px] px-4 md:px-8">
          {steps.map((s, i) => (
            <li
              key={s.topic.slug}
              className="step-indent"
              style={{ ["--i" as string]: i }}
            >
              {s.via && (
                <p className="flex items-center gap-2 py-2 pl-1" aria-label={`which is ${s.via.toLowerCase()}`}>
                  <span aria-hidden="true" className="h-5 w-px bg-accent" />
                  <span className="meta text-accent">{s.via.toLowerCase()}</span>
                </p>
              )}
              <Link
                href={`/topics/${s.topic.slug}`}
                className="group flex items-baseline gap-4 border-t border-ink py-3 md:gap-6"
              >
                <span className="meta w-6 shrink-0 text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                <span className="display text-[1.75rem] leading-[1.05] transition-colors group-hover:text-accent md:text-[2.5rem]">
                  {s.topic.title}
                </span>
                <span aria-hidden="true" className="arrow ml-auto hidden text-xl text-ink-3 group-hover:text-accent sm:inline">→</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* ============================ Seven ways in ============================ */}
      <section aria-labelledby="ways" className="mx-auto mt-32 max-w-[1400px] px-4 md:mt-40 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-ink pt-6">
          <h2 id="ways" className="display text-[clamp(2rem,4.5vw,3.5rem)]">Seven ways in</h2>
          <Link href="/topics" className="group text-[15px] hover:text-accent">
            The full index <span aria-hidden="true" className="arrow">→</span>
          </Link>
        </div>
        <div className="mt-10 grid gap-px bg-rule sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => {
            const topics = getTopicsByCategory(c.id);
            return (
              <div key={c.id} className={`flex flex-col bg-paper p-5 md:p-6 ${i === 0 ? "sm:col-span-2" : ""}`}>
                <div className="flex items-baseline justify-between">
                  <Link href={`/topics#${c.id}`} className={`font-semibold tracking-[-0.02em] hover:text-accent ${i === 0 ? "text-[2rem] md:text-[2.5rem]" : "text-[1.375rem]"}`}>
                    {c.name}
                  </Link>
                  <span aria-hidden="true" className="font-mono text-ink-3">{c.glyph}</span>
                </div>
                <p className={`mt-2 text-ink-2 ${i === 0 ? "max-w-[40ch] text-[16px]" : "text-[14px]"}`}>{c.description}</p>
                <ul className="mt-auto pt-6">
                  {topics.map((t) => (
                    <li key={t.slug}>
                      <Link href={`/topics/${t.slug}`} className="group flex items-baseline justify-between gap-3 border-t border-rule py-2 text-[14px] hover:text-accent">
                        <span>{t.title}</span>
                        <span aria-hidden="true" className="arrow text-ink-3">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================ Close ================================ */}
      <section className="mx-auto mt-32 max-w-[1400px] px-4 md:mt-40 md:px-8">
        <div className="grid gap-8 border-y border-ink py-14 md:grid-cols-12 md:items-end md:py-20">
          <p className="display text-[clamp(2.5rem,6vw,5rem)] md:col-span-8">Not sure where to begin? Let chance decide.</p>
          <div className="md:col-span-4 md:justify-self-end">
            <Link href="/random" className="press group flex items-center gap-3 bg-ink px-6 py-4 text-[16px] font-medium text-paper hover:bg-accent hover:text-on-accent">
              Take me somewhere <span aria-hidden="true" className="arrow">↘</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
