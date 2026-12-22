"use client";

import { IconArrowDownRight, IconArrowRight } from "@/components/icons";

import Link from "next/link";
import { RandomLink, useRandom } from "@/components/RandomLink";
import { useSearchParams } from "next/navigation";

/**
 * Shown when a visitor landed here via "Fall in".
 * A quiet note on the same row as "Your trail", so it never pushes the title down.
 */
export function RandomArrival() {
  const params = useSearchParams();
  const { ask } = useRandom();
  if (params.get("via") !== "random") return null;
  return (
    <p className="settle flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-[13px]">
      <span className="meta flex items-center gap-1.5 text-ink-3">
        <IconArrowDownRight className="text-accent" />
        Landed at random
      </span>
      <RandomLink className="group font-medium text-ink underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent">
        Somewhere else <IconArrowRight className="arrow" />
      </RandomLink>
      <button
        type="button"
        onClick={ask}
        className="text-ink-3 underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-ink"
      >
        Change answers
      </button>
    </p>
  );
}
