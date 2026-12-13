import Link from "next/link";

/**
 * A strip of topic titles that runs along the page. It pauses while you point at it or tab into it,
 * and stands still for reduced motion. The second copy is only there to close the loop, so it is
 * hidden from screen readers and the keyboard.
 */
export function Ticker({ topics }: { topics: { slug: string; title: string }[] }) {
  const row = (copy: boolean) => (
    <ul aria-hidden={copy || undefined} className="flex shrink-0 items-center">
      {topics.map((t) => (
        <li key={t.slug} className="flex items-center">
          <Link
            href={`/topics/${t.slug}`}
            tabIndex={copy ? -1 : undefined}
            className="display whitespace-nowrap px-5 py-4 text-[1.375rem] leading-none transition-colors hover:text-accent focus-visible:text-accent md:text-[1.75rem]"
          >
            {t.title}
          </Link>
          <span aria-hidden="true" className="font-mono text-[1.25rem] text-accent">✱</span>
        </li>
      ))}
    </ul>
  );
  return (
    <nav aria-label="Every topic" className="marquee-wrap overflow-hidden border-y-[3px] border-rule bg-ink text-paper">
      <div className="marquee flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </nav>
  );
}
