"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { IconArrowRight, IconCheck } from "@/components/icons";
import { PATH_EVENT, PATH_KEY, START_PATH } from "@/lib/path";

/* ------------------------------ progress store ------------------------------ */

function readDone(): string[] {
  try {
    const raw = localStorage.getItem(PATH_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s) => (START_PATH as readonly string[]).includes(s)) : [];
  } catch {
    return [];
  }
}

let cacheRaw: string | null | undefined;
let cache: string[] = [];
const EMPTY: string[] = [];
function snapshot() {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(PATH_KEY);
  } catch {}
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cache = readDone();
  }
  return cache;
}
function subscribe(cb: () => void) {
  window.addEventListener(PATH_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(PATH_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
export function usePathDone() {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

/** Ticks off a stop when its page is opened, however the reader got there. */
export function PathMark({ slug }: { slug: string }) {
  useEffect(() => {
    if (!(START_PATH as readonly string[]).includes(slug)) return;
    const done = readDone();
    if (done.includes(slug)) return;
    try {
      localStorage.setItem(PATH_KEY, JSON.stringify([...done, slug]));
    } catch {}
    window.dispatchEvent(new Event(PATH_EVENT));
  }, [slug]);
  return null;
}

/* ------------------------------ the /start list ------------------------------ */

export type Stop = { slug: string; title: string; summary: string; minutes: number };

/** The main button: begins the path, or picks it up at the next unread stop. */
export function StartButton({ stops }: { stops: Stop[] }) {
  const done = usePathDone();
  const next = stops.find((s) => !done.includes(s.slug));
  const count = stops.filter((s) => done.includes(s.slug)).length;

  return (
    <div className="settle-2 mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
      <Link
        href={`/topics/${(next ?? stops[0]).slug}?via=start`}
        className="press group flex items-center gap-2.5 whitespace-nowrap bg-ink px-4 py-2.5 font-mono text-[14px] font-bold uppercase text-paper bloom"
      >
        {count === 0 ? "Begin" : next ? `Carry on: stop ${stops.indexOf(next) + 1}` : "Start again"}
        <IconArrowRight className="arrow" />
      </Link>
      {count > 0 && (
        <p className="font-sans tabular-nums text-[15px] text-ink-2">
          {count} of {stops.length} done
        </p>
      )}
    </div>
  );
}

/** The stops as rows of one table; from tablets up, lines run straight down between the columns. */
export function StartList({ stops }: { stops: Stop[] }) {
  const done = usePathDone();
  const next = stops.find((s) => !done.includes(s.slug));

  return (
    <ol className="settle-3">
      {stops.map((s, i) => {
        const isDone = done.includes(s.slug);
        const isNext = next?.slug === s.slug;
        return (
          <li key={s.slug} className="border-t border-rule">
            <Link
              href={`/topics/${s.slug}?via=start`}
              className="group grid grid-cols-[2.75rem_minmax(0,1fr)_auto] transition-colors hover:bg-paper-2 focus-visible:bg-paper-2 md:grid-cols-[5.5rem_minmax(0,1fr)_6rem_5rem]"
            >
              <span className={`meta py-5 pl-4 leading-[1.75rem] md:py-6 md:pl-8 ${isNext ? "text-accent" : "text-ink-3"}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 py-5 pl-2 pr-4 md:border-l md:border-rule md:px-6 md:py-6">
                <span className="display block text-[1.25rem] leading-[1.75rem] group-hover:text-accent md:text-[1.5rem]">{s.title}</span>
                <span className="mt-1 block max-w-[60ch] text-[15px] leading-snug text-ink-2">{s.summary}</span>
                <span className="meta mt-3 block text-ink-3 md:hidden">{s.minutes} min</span>
              </span>
              <span className="meta hidden border-l border-rule px-4 py-6 leading-[1.75rem] text-ink-3 md:block">{s.minutes} min</span>
              <span className="flex justify-center py-6 pr-4 md:border-l md:border-rule md:px-0 md:py-7">
                <span
                  role="img"
                  aria-label={isDone ? "Done" : "Not read yet"}
                  className={`grid size-5 place-items-center border ${isDone ? "border-ink bg-ink text-paper" : "border-rule"}`}
                >
                  {isDone && <IconCheck className="text-[12px]" />}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------ the bar on a topic ------------------------------ */

export function PathBar({ slug, stops, doors }: { slug: string; stops: { slug: string; title: string }[]; doors: { slug: string; title: string }[] }) {
  const params = useSearchParams();
  const done = usePathDone();
  const i = stops.findIndex((s) => s.slug === slug);
  if (params.get("via") !== "start" || i < 0) return null;
  const next = stops[i + 1];

  return (
    <nav aria-label="Start here" className="settle border-b border-rule bg-paper-2 px-4 py-4 md:px-8 md:py-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Link href="/start" className="meta text-accent hover:underline">
          Start here · Stop {i + 1} of {stops.length}
        </Link>
        <ol aria-hidden="true" className="flex gap-1">
          {stops.map((s, j) => (
            <li
              key={s.slug}
              className={`h-1 w-4 sm:w-6 ${j === i ? "bg-accent" : done.includes(s.slug) ? "bg-ink" : "bg-rule"}`}
            />
          ))}
        </ol>
      </div>
      {next ? (
        <Link href={`/topics/${next.slug}?via=start`} className="group mt-3 flex items-baseline justify-between gap-4 text-[15px]">
          <span>
            <span className="text-ink-3">Next: </span>
            <span className="font-medium group-hover:text-accent">{next.title}</span>
          </span>
          <IconArrowRight className="arrow shrink-0" />
        </Link>
      ) : (
        <div className="mt-3 text-[15px]">
          <p>
            <span className="font-medium">That's the whole path.</span> <span className="text-ink-2">Now fall further:</span>
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {doors.map((d) => (
              <li key={d.slug}>
                <Link href={`/topics/${d.slug}`} className="press group inline-flex items-center gap-2 border border-rule bg-paper px-3 py-2 text-[14px] bloom flat">
                  {d.title} <IconArrowRight className="arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
