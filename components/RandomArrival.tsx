"use client";

import { IconArrowDownRight, IconArrowRight } from "@/components/icons";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

/**
 * Shown when a visitor landed here via "Take me somewhere".
 * A quiet note on the same row as "Your trail", so it never pushes the title down.
 */
export function RandomArrival() {
  const params = useSearchParams();
  if (params.get("via") !== "random") return null;
  return (
    <p className="settle flex shrink-0 items-center gap-3 text-[13px]">
      <span className="meta flex items-center gap-1.5 text-ink-3">
        <IconArrowDownRight className="text-accent" />
        Landed at random
      </span>
      <Link href="/random" className="group font-medium text-ink underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent">
        Somewhere else <IconArrowRight className="arrow" />
      </Link>
    </p>
  );
}
