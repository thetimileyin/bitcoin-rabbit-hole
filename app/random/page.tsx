import type { Metadata } from "next";
import { RandomDiscovery } from "@/components/RandomDiscovery";
import { getPublishedTopics } from "@/lib/content";

export const metadata: Metadata = {
  title: "Take me somewhere",
  robots: { index: false },
};

export default function RandomPage() {
  // Only published topics are eligible. Drafts never appear here.
  return <RandomDiscovery slugs={getPublishedTopics().map((t) => t.slug)} />;
}
