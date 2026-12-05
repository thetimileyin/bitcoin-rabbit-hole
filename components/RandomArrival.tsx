"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

/** Shown when a visitor landed here via "Take me somewhere". */
export function RandomArrival() {
  const params = useSearchParams();
  if (params.get("via") !== "random") return null;
  return (
    <div className="settle mb-8 flex flex-wrap items-center justify-between gap-3 border border-ink bg-ink px-4 py-3 text-paper">
      <p className="text-[14px]">
        <span aria-hidden="true" className="mr-2 text-accent">↘</span>
        You fell in here at random.
      </p>
      <Link href="/random" className="press group text-[14px] font-medium underline decoration-paper/40 underline-offset-4 hover:decoration-paper">
        Take me somewhere else <span aria-hidden="true" className="arrow">→</span>
      </Link>
    </div>
  );
}
