import { IconArrowUpRight } from "@/components/icons";
import Link from "next/link";
import type { Topic } from "@/content/types";
import { formatReviewDate, issueUrl, LAUNCH_REVIEW } from "@/lib/site";

/**
 * Every topic invites corrections. A wide card: the invitation, review date and
 * credits on the left, three actions as rows on the right. Each action opens a
 * GitHub issue form already filled in for this topic.
 */
export function ImprovePage({ topic }: { topic: Topic }) {
  const actions = [
    { n: "01", label: "Report an error", hint: "Something wrong or out of date", href: issueUrl("correction", { topic: topic.slug }, `Correction: ${topic.shortTitle}`) },
    { n: "02", label: "Suggest a source", hint: "A better or extra reference", href: issueUrl("source", { topic: topic.slug }, `Source: ${topic.shortTitle}`) },
    { n: "03", label: "Suggest a connection", hint: "A link the map is missing", href: issueUrl("connection", { from: topic.slug }, `Connection: ${topic.shortTitle}`) },
  ];
  const reviewed = topic.lastReviewed ?? LAUNCH_REVIEW;
  const contributors = topic.contributors ?? [];

  return (
    <section
      aria-labelledby="improve"
      className="grid border-[0.5px] border-rule bg-paper-2/60 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      {/* Invitation and credits */}
      <div className="flex flex-col p-5 md:p-8">
        <p className="kicker text-accent">Improve this page</p>
        <h2 id="improve" className="display mt-3 max-w-[18ch] text-[clamp(1.375rem,2.4vw,2rem)] leading-[1.08]">
          Spotted something? Make it better.
        </h2>
        <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-ink-2">
          Curated by people, checked against sources. Every accepted contribution is credited here.
        </p>

        <dl className="mt-8 grid gap-5 border-t-[0.5px] border-rule pt-5 text-[13px] sm:grid-cols-2 lg:mt-auto">
          <div>
            <dt className="meta text-ink-3">Last reviewed</dt>
            <dd className="mt-1.5 text-ink">
              <time dateTime={reviewed}>{formatReviewDate(reviewed)}</time>
            </dd>
          </div>
          <div>
            <dt className="meta text-ink-3">Contributors</dt>
            <dd className="mt-1.5">
              {contributors.length ? (
                <ul className="space-y-1">
                  {contributors.map((c) => (
                    <li key={`${c.name}-${c.contribution}`} className="text-ink-2">
                      {c.url ? (
                        <a href={c.url} target="_blank" rel="noreferrer" className="topic-link font-medium text-ink">{c.name}</a>
                      ) : (
                        <span className="font-medium text-ink">{c.name}</span>
                      )}
                      <span>, {c.contribution}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-ink-2">
                  None yet. Yours could be the first.{" "}
                  <Link href="/contribute" className="topic-link">How review works</Link>
                </p>
              )}
            </dd>
          </div>
        </dl>
      </div>

      {/* Actions: one row each, filling the card's height */}
      <ul className="grid auto-rows-fr gap-[0.5px] border-t-[0.5px] border-rule bg-rule lg:border-t-0 lg:border-l-[0.5px]">
        {actions.map((a) => (
          <li key={a.label} className="flex">
            <a
              href={a.href}
              target="_blank"
              rel="noreferrer"
              className="group grid w-full grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-4 bg-paper px-5 py-6 transition-colors duration-200 hover:bg-paper-2 focus-visible:bg-paper-2 md:px-8"
            >
              <span className="meta text-ink-3 transition-colors group-hover:text-accent">{a.n}</span>
              <span className="min-w-0">
                <span className="block text-[1.25rem] font-semibold leading-tight tracking-[-0.02em] transition-colors group-hover:text-accent">
                  {a.label}
                </span>
                <span className="mt-1 block text-[13.5px] leading-snug text-ink-2">{a.hint}</span>
              </span>
              <IconArrowUpRight className="arrow text-[1.25rem] text-ink-3 transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
              <span className="sr-only">(opens a form on GitHub)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
