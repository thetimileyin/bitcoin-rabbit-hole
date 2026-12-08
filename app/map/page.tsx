import { PageFall } from "@/components/PageFall";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { ExplorationMap } from "@/components/map/ExplorationMap";
import { getCategories, getGraph, getTopic } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: "Exploration map",
  description: "See how Bitcoin's ideas connect, and wander from one to the next.",
  path: "/map",
});

const DEFAULT_FOCUS = "what-is-bitcoin";

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string | string[] }>;
}) {
  const { focus } = await searchParams;
  const requested = Array.isArray(focus) ? focus[0] : focus;
  const initialFocus = requested && getTopic(requested) ? requested : DEFAULT_FOCUS;
  const { nodes, edges } = getGraph();
  const categories = getCategories().map((c) => ({ id: c.id, name: c.name }));

  return (
    <PageFall>
    <div className="settle">
      <h1 className="sr-only">Exploration map</h1>
      <ExplorationMap nodes={nodes} edges={edges} categories={categories} initialFocus={initialFocus} />
    </div>
    </PageFall>
  );
}
