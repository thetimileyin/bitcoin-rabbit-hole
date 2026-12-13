import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FIGURES } from "@/components/figures";
import { StillFit } from "@/components/StillFit";
import { getTopic } from "@/lib/content";

/**
 * A topic's figure alone, for scripts/stills.mjs to photograph into public/stills.
 * Development only: production builds have no such page.
 */
export const metadata: Metadata = { robots: { index: false } };

export default async function StillPage({ params }: { params: Promise<{ slug: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { slug } = await params;
  const fig = getTopic(slug)?.image;
  if (!fig) notFound();
  const F = FIGURES[fig.figure];
  return (
    <StillFit>
      <F />
    </StillFit>
  );
}
