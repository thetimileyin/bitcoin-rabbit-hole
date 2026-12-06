"use client";

import { IconArrowRight } from "@/components/icons";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { recordVisit, uniqueTrail, useTrail } from "@/lib/trail";

export function TrailRecorder({ slug }: { slug: string }) {
  useEffect(() => {
    recordVisit(slug);
  }, [slug]);
  return null;
}

/**
 * The path that led here, e.g. Bitcoin → Mining → Proof of Work.
 * Shows nothing on a first visit, so a new visitor sees no empty widget.
 */
export function TrailBreadcrumb({
  current,
  titles,
}: {
  current: string;
  titles: Record<string, string>;
}) {
  const trail = useTrail();
  const path = uniqueTrail(trail).filter((s) => s !== current && titles[s]).slice(-4);
  const listRef = useRef<HTMLOListElement>(null);
  // On narrow screens, keep the current topic (the end of the trail) in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [path.length, current]);
  if (path.length === 0) return <div className="h-6" aria-hidden="true" />;
  return (
    <nav aria-label="Your trail" className="settle flex h-6 min-w-0 items-center gap-2 overflow-hidden">
      <Link href="/fall" className="meta shrink-0 text-ink-3 hover:text-accent">
        Your fall · {trail.length} deep
      </Link>
      <ol ref={listRef} className="no-scrollbar flex min-w-0 items-center gap-2 overflow-x-auto whitespace-nowrap">
        {path.map((s) => (
          <li key={s} className="flex items-center gap-2">
            <Link href={`/topics/${s}`} className="text-[13px] text-ink-2 hover:text-accent">
              {titles[s]}
            </Link>
            <IconArrowRight className="text-ink-3" />
          </li>
        ))}
        <li aria-current="page" className="text-[13px] font-medium text-ink">
          {titles[current]}
        </li>
      </ol>
    </nav>
  );
}
