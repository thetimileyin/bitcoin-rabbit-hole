import { IconArrowUpRight } from "@/components/icons";
import Link from "next/link";
import type { Topic } from "@/content/types";
import { formatReviewDate, issueUrl, LAUNCH_REVIEW } from "@/lib/site";

/**
 * Every topic invites corrections. Actions open GitHub issue forms already
 * filled in for this topic; accepted contributors are credited here.
 */
export function ImprovePage({ topic }: { topic: Topic }) {
  const actions = [
    { label: "Report an error", hint: "Something wrong or out of date", href: issueUrl("correction", { topic: topic.slug }, `Correction: ${topic.shortTitle}`) },
    { label: "Suggest a source", hint: "A better or extra reference", href: issueUrl("source", { topic: topic.slug }, `Source: ${topic.shortTitle}`) },
    { label: "Suggest a connection", hint: "A link the map is missing", href: issueUrl("connection", { from: topic.slug }, `Connection: ${topic.shortTitle}`) },
  ];
  const reviewed = topic.lastReviewed ?? LAUNCH_REVIEW;
  const contributors = topic.contributors ?? [];

  return (
    <aside aria-labelledby="improve" className="border-[0.5px] border-rule p-5 md:p-6">
      <h2 id="improve" className="text-lg font-semibold tracking-[-0.02em]">Improve this page</h2>
      <p className="mt-1 text-[14px] leading-relaxed text-ink-2">
        Curated by people, checked against sources. Spotted something? Every accepted contribution is credited.
      </p>

      <ul className="mt-4 border-t-[0.5px] border-rule">
        {actions.map((a) => (
          <li key={a.label} className="border-b-[0.5px] border-rule">
            <a href={a.href} target="_blank" rel="noreferrer" className="group flex min-h-12 items-center justify-between gap-3 py-2.5">
              <span>
                <span className="block text-[15px] font-medium transition-colors group-hover:text-accent">{a.label}</span>
                <span className="block text-[12.5px] text-ink-3">{a.hint}</span>
              </span>
              <IconArrowUpRight className="arrow text-ink-3 group-hover:text-accent" />
              <span className="sr-only">(opens a form on GitHub)</span>
            </a>
          </li>
        ))}
      </ul>

      <dl className="mt-5 space-y-3 text-[13px]">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="meta text-ink-3">Last reviewed</dt>
          <dd className="meta text-ink">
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
                No outside contributions yet. Yours could be the first.{" "}
                <Link href="/contribute" className="topic-link">How review works</Link>
              </p>
            )}
          </dd>
        </div>
      </dl>
    </aside>
  );
}
