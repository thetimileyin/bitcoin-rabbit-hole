"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { readTrail } from "@/lib/trail";
import { pickFor, readCompass, type TopicLite } from "@/lib/compass";

/**
 * /random, opened directly (a typed address, a search result, no JavaScript yet).
 * The links on the site go straight to a topic; this page just hands over to one.
 */
export function RandomDiscovery({ topics }: { topics: TopicLite[] }) {
  const router = useRouter();
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    const trail = readTrail();
    const slug = pickFor(topics, readCompass(), trail, trail[trail.length - 1]);
    if (slug) router.replace(`/topics/${slug}?via=random`);
    else setEmpty(true);
  }, [router, topics]);

  if (!empty) {
    return (
      <section className="min-h-[calc(100dvh-4rem)]" aria-live="polite">
        <p className="sr-only">Choosing a topic</p>
      </section>
    );
  }

  return (
    <section className="mx-auto grid min-h-[70dvh] max-w-[1400px] place-items-center px-4 text-center">
      <div>
        <h1 className="display text-5xl">Nowhere to fall, yet.</h1>
        <p className="mx-auto mt-4 max-w-[40ch] text-ink-2">
          There are no published topics to choose from right now. Please check back soon.
        </p>
        <Link href="/" className="press mt-8 inline-block border-[0.5px] border-rule px-5 py-3 bloom">
          Back to the start
        </Link>
      </div>
    </section>
  );
}
