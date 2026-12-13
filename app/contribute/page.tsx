import { IconArrowRight, IconArrowUpRight, IconBook, IconBulb, IconEdit, IconLink } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { PageFall } from "@/components/PageFall";
import { Section } from "@/components/Section";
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
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <header className="grid gap-10 pt-14 md:pt-20 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1 className="display settle text-[clamp(2.125rem,5.5vw,4.5rem)]">Help keep it accurate.</h1>
            <p className="settle-2 mt-8 max-w-[46ch] font-sans text-[1.375rem] leading-[1.45] text-ink-2 md:text-[1.5rem]">
              Bitcoin Rabbit Hole is curated, not generated. Readers catch mistakes, find better sources and suggest where to explore next. Every accepted contribution is reviewed in public and credited.
            </p>
          </div>
        </header>

        {/* Transparency strip: what is here, and how fresh it is. */}
        <dl className="settle-3 mt-14 grid grid-cols-2 gap-[0.5px] border-[0.5px] border-rule bg-rule lg:grid-cols-5">
          {stats.map((s) => (
            <div key={s.k} className="bg-paper px-4 py-4 last:col-span-2 md:px-5 lg:last:col-span-1">
              <dt className="meta text-ink-3">{s.k}</dt>
              <dd className="mt-1 whitespace-nowrap text-[1.5rem] font-semibold tracking-[-0.02em] tabular-nums md:text-[1.75rem]">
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

      <Section id="ways" label="Ways to help" title="Pick what you noticed.">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WAYS.map((w) => (
            <li key={w.template}>
              <a
                href={issueUrl(w.template)}
                target="_blank"
                rel="noreferrer"
                className="group flex h-full flex-col border-[0.5px] border-rule bg-paper p-5 transition-[transform,border-color,background-color] duration-300 ease-[var(--ease-out)] hover:-translate-y-1 hover:border-ink hover:bg-paper-2 md:p-6"
              >
                <w.Icon className="text-[1.75rem] text-ink-3 transition-colors group-hover:text-accent" />
                <span className="mt-10 text-[1.375rem] font-semibold tracking-[-0.02em]">{w.title}</span>
                <span className="mt-2 text-[14px] leading-relaxed text-ink-2">{w.body}</span>
                <span className="meta mt-auto flex items-center justify-between pt-6 text-ink-3">
                  Opens on GitHub <IconArrowUpRight className="arrow text-ink group-hover:text-accent" />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] text-ink-3">
          Forms are on GitHub and need a free account. On any topic page, <span className="text-ink-2">Improve this page</span> opens them already filled in for that topic.
        </p>
      </Section>

      <Section id="review" label="How review works" title="Every change is checked, in public.">
        <ol className="grid gap-[0.5px] border-[0.5px] border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.t} className="relative bg-paper p-5 md:p-6">
              <span className="meta text-ink-3">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-8 text-[1.25rem] font-semibold tracking-[-0.02em]">{s.t}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="standards" label="Editorial standards" title="Accuracy over quantity.">
        <div className="grid gap-[0.5px] border-[0.5px] border-rule bg-rule md:grid-cols-2">
          <div className="bg-paper p-5 md:p-8">
            <h3 className="text-[15px] font-semibold">What we look for</h3>
            <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink-2">
              <li>Primary sources first: the whitepaper, developer docs, BIPs, Lightning specs, original posts and records.</li>
              <li>Plain English that stays true. If simpler would be less accurate, accuracy wins.</li>
              <li>Open debates presented as debates, with the strongest case on each side.</li>
              <li>Short. Topics are discoveries, not textbooks.</li>
            </ul>
          </div>
          <div className="bg-paper p-5 md:p-8">
            <h3 className="text-[15px] font-semibold">What we don't publish</h3>
            <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink-2">
              <li>AI-generated text. Research with any tool, but the words and the checking must be yours.</li>
              <li>Price predictions or investment advice.</li>
              <li>Promotion of companies, tokens or products.</li>
              <li>Personal information about private individuals.</li>
            </ul>
          </div>
        </div>
        <p className="mt-4 text-[14px] text-ink-2">
          The full guide, including house style and how to send changes directly, is in{" "}
          <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noreferrer" className="topic-link">CONTRIBUTING.md <IconArrowUpRight /></a>.
        </p>
      </Section>

      <Section id="credits" label="Credits" title="The people who made it better.">
        {credits.length ? (
          <ul className="grid gap-[0.5px] border-[0.5px] border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
            {credits.map((c) => (
              <li key={`${c.name}-${c.topic.slug}-${c.contribution}`} className="bg-paper p-5">
                <p className="font-semibold">
                  {c.url ? <a href={c.url} target="_blank" rel="noreferrer" className="topic-link">{c.name}</a> : c.name}
                </p>
                <p className="mt-1 text-[14px] text-ink-2">{c.contribution}</p>
                <Link href={`/topics/${c.topic.slug}`} className="meta mt-3 inline-block text-ink-3 hover:text-accent">
                  {c.topic.shortTitle} <IconArrowRight />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="border-[0.5px] border-dashed border-rule p-6 md:p-10">
            <p className="max-w-[48ch] text-[16px] leading-relaxed text-ink-2">
              No outside contributions yet. The first accepted contributor will be listed here, and on the topic they improved.
            </p>
            <a href={issueUrl("correction")} target="_blank" rel="noreferrer" className="press group mt-6 inline-flex items-center gap-3 bg-ink px-5 py-3 text-[15px] font-medium text-paper bloom">
              Be the first <IconArrowUpRight className="arrow" />
            </a>
          </div>
        )}
      </Section>

      <Section
        id="code"
        label="Code and content"
        title="Prefer to send changes directly?"
        aside={
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="press group flex items-center gap-2.5 whitespace-nowrap border-[0.5px] border-rule px-5 py-3.5 text-[15px] bloom">
            View the repository <IconArrowUpRight className="arrow" />
          </a>
        }
      >
        <p className="max-w-[60ch] text-[15px] leading-relaxed text-ink-2">
          Topics, connections and quiz questions are plain typed files, separate from the interface. Run <code className="font-sans tabular-nums text-[13px] text-ink">npm run validate</code> before opening a pull request: it checks every link, connection, source and question.
        </p>
      </Section>
    </PageFall>
  );
}
