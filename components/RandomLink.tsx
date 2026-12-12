"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { readTrail } from "@/lib/trail";
import { pickFor, readCompass, type TopicLite } from "@/lib/compass";
import { RandomQuestions } from "@/components/RandomQuestions";

type Ctx = {
  topics: TopicLite[];
  /** Pick a topic that suits the visitor's answers, avoiding the page they are on. */
  pick: () => string | null;
  /** Ask the two questions, then go somewhere that fits. */
  ask: () => void;
};

const Random = createContext<Ctx>({ topics: [], pick: () => null, ask: () => {} });

/** The published topics (slug, level, category), handed down once from the layout, and the questions dialog. */
export function RandomTopics({ topics, children }: { topics: TopicLite[]; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [asking, setAsking] = useState(false);

  const pick = useCallback(() => {
    const trail = readTrail();
    const current = pathname.startsWith("/topics/") ? pathname.slice(8) : trail[trail.length - 1];
    return pickFor(topics, readCompass(), trail, current);
  }, [topics, pathname]);

  const go = useCallback(() => {
    setAsking(false);
    const slug = pick();
    if (slug) router.push(`/topics/${slug}?via=random`);
  }, [pick, router]);

  const value = useMemo(() => ({ topics, pick, ask: () => setAsking(true) }), [topics, pick]);

  return (
    <Random.Provider value={value}>
      {children}
      <RandomQuestions open={asking} onClose={() => setAsking(false)} onDone={go} />
    </Random.Provider>
  );
}

export function useRandom() {
  return useContext(Random);
}

/**
 * "Take me somewhere": goes straight to a random topic, whose headline then decodes on arrival.
 * The first time, it asks two quick questions so the pick suits what the visitor knows.
 * After that the choice is made (and prefetched) as the pointer or focus arrives, so the click
 * itself has nothing left to wait for. Without JavaScript the link still works through /random.
 */
export function RandomLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const { pick: choose, ask } = useRandom();
  const router = useRouter();
  const picked = useRef<string | null>(null);

  const pick = () => {
    if (!readCompass()) return null;
    if (picked.current) return picked.current;
    const slug = choose();
    if (slug) {
      picked.current = slug;
      router.prefetch(`/topics/${slug}`);
    }
    return slug;
  };

  return (
    <Link
      href="/random"
      prefetch={false}
      className={className}
      onPointerEnter={pick}
      onFocus={pick}
      onTouchStart={pick}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        if (!readCompass()) return ask();
        const slug = pick();
        picked.current = null;
        if (slug) router.push(`/topics/${slug}?via=random`);
      }}
    >
      {children}
    </Link>
  );
}
