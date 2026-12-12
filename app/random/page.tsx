import type { Metadata } from "next";
import { RandomDiscovery } from "@/components/RandomDiscovery";
import { getPublishedTopics } from "@/lib/content";

export const metadata: Metadata = {
  title: "Take me somewhere",
  robots: { index: false },
};

export default function RandomPage() {
  // Only published topics are eligible. Drafts never appear here.
  return <RandomDiscovery topics={getPublishedTopics().map((t) => ({ slug: t.slug, level: t.difficultyLevel, category: t.category }))} />;
}
