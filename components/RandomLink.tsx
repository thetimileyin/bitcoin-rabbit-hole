"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useRef } from "react";
import { pickRandom, readTrail } from "@/lib/trail";

/** The published topic slugs, handed down once from the layout. */
const Slugs = createContext<string[]>([]);

export function RandomTopics({ slugs, children }: { slugs: string[]; children: React.ReactNode }) {
  return <Slugs.Provider value={slugs}>{children}</Slugs.Provider>;
}

/**
 * "Take me somewhere": goes straight to a random topic, whose headline then
 * decodes on arrival. The choice is made (and prefetched) as the pointer or
 * focus arrives, so the click itself has nothing left to wait for.
 * Without JavaScript the link still works through /random.
 */
export function RandomLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const slugs = useContext(Slugs);
  const router = useRouter();
  const pathname = usePathname();
  const picked = useRef<string | null>(null);

  const pick = () => {
    if (picked.current) return picked.current;
    const trail = readTrail();
    const here = pathname.startsWith("/topics/") ? pathname.slice(8) : trail[trail.length - 1];
    const slug = pickRandom(slugs, trail, here);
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
        const slug = pick();
        if (!slug) return;
        e.preventDefault();
        picked.current = null;
        router.push(`/topics/${slug}?via=random`);
      }}
    >
      {children}
    </Link>
  );
}
