import { IconArrowRight } from "@/components/icons";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Connection } from "@/lib/content";
import { groupConnections } from "@/lib/content";
import { Still } from "@/components/Still";

/** Desktop rail / mobile block listing every connection, grouped by relationship. */
export function ConnectionsList({
  connections,
  compact = false,
}: {
  connections: Connection[];
  compact?: boolean;
}) {
  const groups = groupConnections(connections);
  return (
    <div>
      {groups.map(([label, conns]) => (
        <div key={label}>
          <h3 className="meta border-b border-rule px-4 pb-2 pt-5 text-ink-3 md:px-8">{label}</h3>
          <ul>
            {conns.map((c) => (
              <li key={c.topic.slug} className="border-b border-rule">
                <Link
                  href={`/topics/${c.topic.slug}`}
                  className="group flex min-h-11 items-start justify-between gap-3 px-4 py-3 transition-colors hover:bg-paper-2 focus-visible:bg-paper-2 md:px-8"
                >
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium leading-snug transition-colors group-hover:text-accent">
                      {c.topic.shortTitle}
                    </span>
                    {!compact && (
                      <span className="mt-0.5 block text-[13px] leading-snug text-ink-3">{c.note}</span>
                    )}
                  </span>
                  <IconArrowRight className="arrow pt-0.5 text-ink-3 group-hover:text-accent" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** The "where next" section at the end of a topic: one cell per suggestion, picture first on wide screens. */
export function FallFurther({ suggestions }: { suggestions: { topic: Connection["topic"]; label?: string; note: string }[] }) {
  return (
    <ol className="cells md:auto-cols-fr md:grid-flow-col">
      {suggestions.map((s) => (
        <li key={s.topic.slug} className="flex bg-paper md:first:[&_a>span]:pl-8">
          <Link
            href={`/topics/${s.topic.slug}`}
            className="group grid w-full grid-cols-[minmax(0,1fr)_6rem] content-start gap-x-4 gap-y-2 px-4 py-6 transition-colors hover:bg-paper-2 focus-visible:bg-paper-2 md:flex md:flex-col md:gap-0 md:p-0"
          >
            <Still
              slug={s.topic.slug}
              sizes="(min-width: 768px) 470px, 160px"
              className="col-start-2 row-span-3 row-start-1 self-start md:self-stretch md:border-x-0 md:border-t-0 md:[&_img]:aspect-video md:[&_img]:scale-100 md:group-hover:[&_img]:scale-[1.04]"
            />
            {s.label && <span className="meta col-start-1 text-ink-3 md:px-6 md:pt-6 lg:px-8">{s.label}</span>}
            <ViewTransition name={`title-${s.topic.slug}`} share="title-morph" default="none">
              <span className={`display col-start-1 text-[1.5rem] leading-[1.08] transition-colors group-hover:text-accent md:px-6 lg:px-8 lg:text-[1.875rem] lg:leading-[1.04] ${s.label ? "md:mt-3" : "md:pt-6"}`}>
                {s.topic.title}
              </span>
            </ViewTransition>
            <span className="col-start-1 text-[15px] leading-relaxed text-ink-2 md:mt-3 md:px-6 md:pb-8 lg:px-8">{s.note}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
