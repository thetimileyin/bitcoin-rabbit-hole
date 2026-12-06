"use client";

import Link from "next/link";
import { useTrail } from "@/lib/trail";

/** How far down: one step per topic read this session. */
export function useDepth() {
  return useTrail().length;
}

/**
 * The deeper you go, the darker the edges of the page: a fixed vignette whose
 * strength follows your depth, up to sixteen topics. Purely decorative.
 */
export function DepthShade() {
  const depth = useDepth();
  return <div aria-hidden="true" className="depth-shade" style={{ ["--depth" as string]: Math.min(depth, 16) / 16 }} />;
}

/** Header counter, e.g. "7 deep", linking to the drawing of your fall. Hidden until you've read something. */
export function DepthLink() {
  const depth = useDepth();
  if (depth === 0) return null;
  return (
    <Link
      href="/fall"
      className="meta mr-1 hidden items-center gap-2 whitespace-nowrap px-2 py-3 text-ink-3 transition-colors hover:text-accent md:flex"
      aria-label={`${depth} ${depth === 1 ? "topic" : "topics"} deep. See your fall.`}
    >
      <span aria-hidden="true" className="h-3 w-px bg-accent" />
      {depth} deep
    </Link>
  );
}
