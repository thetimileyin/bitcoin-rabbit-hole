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
    <div className="space-y-6">
      {groups.map(([label, conns]) => (
        <div key={label}>
          <h3 className="meta text-ink-3">{label}</h3>
          <ul className="mt-2 border-t-[0.5px] border-rule">
            {conns.map((c) => (
              <li key={c.topic.slug} className="border-b-[0.5px] border-rule">
                <Link
                  href={`/topics/${c.topic.slug}`}
                  className="group flex min-h-11 items-start justify-between gap-3 py-2.5"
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

/** The "where next" section at the end of a topic. */
export function FallFurther({ suggestions }: { suggestions: Connection[] }) {
  return (
    <ol className="border-t-[0.5px] border-rule">
      {suggestions.map((s) => (
        <li key={s.topic.slug} className="border-b-[0.5px] border-rule">
          <Link
            href={`/topics/${s.topic.slug}`}
            className="group grid grid-cols-[1fr_6rem] gap-x-4 gap-y-2 py-6 transition-colors md:grid-cols-12 md:items-baseline md:gap-6 md:py-8"
          >
            <span className="meta col-start-1 text-ink-3 md:col-span-2">{s.label}</span>
            <Still slug={s.topic.slug} sizes="(min-width: 768px) 320px, 160px" className="col-start-2 row-span-3 row-start-1 self-start md:order-last md:col-span-2 md:col-start-auto md:row-span-1 md:row-start-auto md:self-center" />
            <ViewTransition name={`title-${s.topic.slug}`} share="title-morph" default="none">
              <span className="display col-start-1 text-[1.5rem] leading-[1.08] transition-colors group-hover:text-accent md:col-span-5 md:col-start-auto md:text-[2.125rem] md:leading-[1.04]">
                {s.topic.title}
              </span>
            </ViewTransition>
            <span className="col-start-1 text-[15px] leading-relaxed text-ink-2 md:col-span-3 md:col-start-auto">{s.note}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
