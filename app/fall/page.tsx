import type { Metadata } from "next";
import { PageFall } from "@/components/PageFall";
import { YourFall } from "@/components/YourFall";
import { getCategories, getGraph } from "@/lib/content";

export const metadata: Metadata = {
  title: "Your fall",
  description: "The path you took through Bitcoin, drawn across the map.",
  robots: { index: false },
};

export default function FallPage() {
  const { nodes, edges } = getGraph();
  const categories = getCategories().map((c) => ({ id: c.id, name: c.name }));
  return (
    <PageFall>
      <YourFall nodes={nodes} edges={edges} categories={categories} />
    </PageFall>
  );
}
