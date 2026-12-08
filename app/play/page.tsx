import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { PageFall } from "@/components/PageFall";
import { ThreadGame } from "@/components/ThreadGame";
import { getCategories, getGraph } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: "Find the thread",
  description: "Two Bitcoin topics. Find the path between them through their connections, in as few steps as you can.",
  path: "/play",
});

export default function PlayPage() {
  const { nodes, edges } = getGraph();
  const categories = getCategories().map((c) => ({ id: c.id, name: c.name }));
  return (
    <PageFall>
      <ThreadGame nodes={nodes} edges={edges} categories={categories} />
    </PageFall>
  );
}
