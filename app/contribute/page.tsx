import { IconArrowRight, IconArrowUpRight, IconBook, IconBulb, IconEdit, IconLink } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { PageFall } from "@/components/PageFall";
import { GridSection } from "@/components/GridSection";
import { getEdges, getPublishedTopics, getQuiz } from "@/lib/content";
import { formatReviewDate, formatShortDate, issueUrl, LAUNCH_REVIEW, pageMeta, REPO_URL, type IssueTemplate } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Contribute",
  description: "Help keep Bitcoin Rabbit Hole accurate: report errors, suggest sources, connections and new topics.",
  path: "/contribute",
});

const WAYS: { template: IssueTemplate; title: string; body: string; Icon: (p: { className?: string }) => React.ReactNode }[] = [
  { template: "correction", title: "Report an error", body: "Something wrong, out of date or misleading. Quote it, fix it, link a source.", Icon: IconEdit },
  { template: "source", title: "Suggest a source", body: "A primary document or better reference that backs up a claim.", Icon: IconBook },
  { template: "connection", title: "Suggest a connection", body: "Two topics related in a way the map doesn't show yet.", Icon: IconLink },
  { template: "topic", title: "Suggest a topic", body: "An idea, person, technology or story worth falling into.", Icon: IconBulb },
];

const STEPS = [
  { t: "Suggest", d: "Open a short form on GitHub. It's labelled for review." },
  { t: "Check", d: "A maintainer verifies it against the source, and may ask questions in public." },
  { t: "Publish", d: "Accepted changes go live in the next update, linked from the issue." },
  { t: "Credit", d: "Your name or handle appears on the topic and on this page." },
];

const STANDARDS = [
  {
    t: "What we look for",
    items: [
      "Primary sources first: the whitepaper, developer docs, BIPs, Lightning specs, original posts and records.",
      "Plain English that stays true. If simpler would be less accurate, accuracy wins.",
      "Open debates presented as debates, with the strongest case on each side.",
      "Short. Topics are discoveries, not textbooks.",
    ],
  },
  {
    t: "What we don't publish",
    items: [
      "AI-generated text. Research with any tool, but the words and the checking must be yours.",
      "Price predictions or investment advice.",
      "Promotion of companies, tokens or products.",
      "Personal information about private individuals.",
    ],
  },
];

export default function ContributePage() {
  const topics = getPublishedTopics();
  const sources = new Set(topics.flatMap((t) => t.sources.map((s) => s.url))).size;
  const questions = topics.reduce((n, t) => n + getQuiz(t.slug).length, 0);
  const latest = topics.map((t) => t.lastReviewed ?? LAUNCH_REVIEW).sort().at(-1) ?? LAUNCH_REVIEW;
  const credits = topics.flatMap((t) => (t.contributors ?? []).map((c) => ({ ...c, topic: t })));

  const stats: { k: string; v: string; full?: string; iso?: string }[] = [
    { k: "Topics", v: String(topics.length) },
    { k: "Connections", v: String(getEdges().length) },
    { k: "Distinct sources", v: String(sources) },
    { k: "Quiz questions", v: String(questions) },
    { k: "Last reviewed", v: formatShortDate(latest), full: formatReviewDate(latest), iso: latest },
  ];

  return (
    <PageFall>
      <div className="frame-end">
        <div className="frame">
          <header className="px-4 py-12 md:px-8 md:py-16">
            <h1 className="display settle text-[clamp(2.125rem,5.5vw,4.5rem)]">Help keep it accurate.</h1>
            <p className="settle-2 mt-6 max-w-[46ch] font-sans text-[1.375rem] leading-[1.45] text-ink-2 md:text-[1.5rem]">
              Bitcoin Rabbit Hole is curated, not generated. Readers catch mistakes, find better sources and suggest where to explore next. Every accepted contribution is reviewed in public and credited.
            </p>
          </header>

          {/* Transparency strip: what is here, and how fresh it is. */}
          <dl className="cells settle-3 grid-cols-2 border-t border-rule lg:grid-cols-5">
            {stats.map((s) => (
              <div key={s.k} className="bg-paper px-4 py-5 last:col-span-2 md:px-8 lg:last:col-span-1">
                <dt className="meta text-ink-3">{s.k}</dt>
                <dd className="display mt-1 whitespace-nowrap text-[1.5rem] tabular-nums md:text-[1.75rem]">
                  {s.iso ? (
                    <time dateTime={s.iso} title={s.full}>
                      {s.v}
                    </time>
                  ) : (
                    s.v
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <GridSection id="ways" label="Ways to help" title="Pick what you noticed.">
          <ul className="cells sm:grid-cols-2 lg:grid-cols-4">
            {WAYS.map((w) => (
              <li key={w.template} className="flex bg-paper">
                <a
                  href={issueUrl(w.template)}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex w-full flex-col px-4 py-6 transition-colors hover:bg-paper-2 focus-visible:bg-paper-2 md:p-8"
                >
                  <w.Icon className="text-[1.75rem] text-ink-3 transition-colors group-hover:text-accent" />
                  <span className="display mt-6 text-[1.375rem] transition-colors group-hover:text-accent md:mt-10">{w.title}</span>
                  <span className="mt-2 text-[14px] leading-relaxed text-ink-2">{w.body}</span>
                  <span className="meta mt-auto flex items-center justify-between pt-6 text-ink-3">
                    Opens on GitHub <IconArrowUpRight className="arrow text-ink group-hover:text-accent" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="border-t border-rule px-4 py-4 text-[13px] text-ink-3 md:px-8">
            Forms are on GitHub and need a free account. On any topic page, <span className="text-ink-2">Improve this page</span> opens them already filled in for that topic.
          </p>
        </GridSection>

        <GridSection id="review" label="How review works" title="Every change is checked, in public.">
          <ol className="cells sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.t} className="bg-paper px-4 py-6 md:p-8">
                <span className="meta text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                <p className="display mt-4 text-[1.375rem] md:mt-8">{s.t}</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{s.d}</p>
              </li>
            ))}
          </ol>
        </GridSection>

        <GridSection id="standards" label="Editorial standards" title="Accuracy over quantity.">
          {/* Rows are shared across the two lists, so their lines meet even when one side wraps. */}
          <div className="cells md:grid-cols-2 md:gap-y-0">
            {STANDARDS.map((g) => (
              <div key={g.t} className="bg-paper md:row-span-5 md:grid md:grid-rows-subgrid">
                <h3 className="px-4 py-4 text-[15px] font-semibold md:px-8">{g.t}</h3>
                <ul className="text-[15px] leading-relaxed text-ink-2 md:contents">
                  {g.items.map((x) => (
                    <li key={x} className="border-t border-rule px-4 py-4 md:px-8">
                      <span className="block max-w-[60ch]">{x}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="border-t border-rule px-4 py-4 text-[14px] text-ink-2 md:px-8">
            The full guide, including house style and how to send changes directly, is in{" "}
            <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noreferrer" className="topic-link">CONTRIBUTING.md <IconArrowUpRight /></a>.
          </p>
        </GridSection>

        <GridSection
          id="credits"
          label="Credits"
          title="The people who made it better."
          aside={
            <a href={issueUrl("correction")} target="_blank" rel="noreferrer" className="group flex flex-1 items-end justify-between gap-4 bg-ink px-4 py-6 font-mono text-[14px] font-bold uppercase text-paper md:p-8">
              {credits.length ? "Join them" : "Be the first"} <IconArrowUpRight className="arrow" />
            </a>
          }
        >
          {credits.length ? (
            <ul className="divide-y divide-rule">
              {credits.map((c) => (
                <li key={`${c.name}-${c.topic.slug}-${c.contribution}`} className="grid gap-x-8 gap-y-1 px-4 py-5 md:grid-cols-[14rem_1fr_auto] md:items-baseline md:px-8">
                  <p className="font-semibold">
                    {c.url ? <a href={c.url} target="_blank" rel="noreferrer" className="topic-link">{c.name}</a> : c.name}
                  </p>
                  <p className="text-[14px] text-ink-2">{c.contribution}</p>
                  <Link href={`/topics/${c.topic.slug}`} className="meta text-ink-3 hover:text-accent">
                    {c.topic.shortTitle} <IconArrowRight />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="max-w-[56ch] px-4 py-8 text-[16px] leading-relaxed text-ink-2 md:px-8">
              No outside contributions yet. The first accepted contributor will be listed here, and on the topic they improved.
            </p>
          )}
        </GridSection>

        <GridSection
          id="code"
          label="Code and content"
          title="Prefer to send changes directly?"
          aside={
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="group flex flex-1 items-end justify-between gap-4 px-4 py-6 font-mono text-[14px] font-bold uppercase transition-colors hover:bg-paper-2 hover:text-accent md:p-8">
              View the repository <IconArrowUpRight className="arrow" />
            </a>
          }
        >
          <p className="max-w-[68ch] px-4 py-8 text-[16px] leading-relaxed text-ink-2 md:px-8">
            Topics, connections and quiz questions are plain typed files, separate from the interface. Run <code className="font-sans tabular-nums text-[14px] text-ink">npm run validate</code> before opening a pull request: it checks every link, connection, source and question.
          </p>
        </GridSection>
      </div>
    </PageFall>
  );
}
