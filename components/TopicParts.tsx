import Link from "next/link";
import type { Category, Topic } from "@/content/types";
import type { Connection } from "@/lib/content";
import { groupConnections } from "@/lib/content";

/**
 * Typographic fallback for topics without an image. A deliberate composition,
 * not an empty frame: the category glyph, the topic's initial, and its category.
 */
export function TopicFallback({ topic, category }: { topic: Topic; category: Category }) {
  const initial = topic.shortTitle.replace(/^the\s+/i, "").charAt(0);
  return (
    <div
      className="relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden border border-ink bg-paper-2 p-5"
      role="img"
      aria-label={`${category.name}: ${topic.shortTitle}`}
    >
      <span className="meta text-ink-3">{category.name}</span>
      <span aria-hidden="true" className="display pointer-events-none absolute -bottom-[0.18em] -right-[0.04em] select-none text-[15rem] leading-none text-ink/[0.07] md:text-[18rem]">
        {category.glyph}
      </span>
      <span aria-hidden="true" className="display relative text-[7rem] leading-none md:text-[9rem]">
        {initial}
        <span className="text-accent">.</span>
      </span>
    </div>
  );
}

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
          <ul className="mt-2 border-t border-rule">
            {conns.map((c) => (
              <li key={c.topic.slug} className="border-b border-rule">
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
                  <span aria-hidden="true" className="arrow pt-0.5 text-ink-3 group-hover:text-accent">→</span>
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
    <ol className="border-t border-ink">
      {suggestions.map((s) => (
        <li key={s.topic.slug} className="border-b border-ink">
          <Link
            href={`/topics/${s.topic.slug}`}
            className="group grid gap-2 py-6 transition-colors md:grid-cols-12 md:items-baseline md:gap-6 md:py-8"
          >
            <span className="meta text-ink-3 md:col-span-2">{s.label}</span>
            <span className="display text-[2rem] leading-[1.02] transition-colors group-hover:text-accent md:col-span-6 md:text-[2.75rem]">
              {s.topic.title}
            </span>
            <span className="text-[15px] leading-relaxed text-ink-2 md:col-span-3">{s.note}</span>
            <span aria-hidden="true" className="arrow hidden justify-self-end text-2xl md:col-span-1 md:block">→</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
