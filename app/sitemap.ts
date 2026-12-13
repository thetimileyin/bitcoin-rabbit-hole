import type { MetadataRoute } from "next";
import { getPublishedTopics } from "@/lib/content";
import { absolute, LAUNCH_REVIEW } from "@/lib/site";

/** Every public page. "Your fall" and "Take me somewhere" are personal or random, so they stay out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: absolute("/"), priority: 1 },
    { url: absolute("/start"), priority: 0.9 },
    { url: absolute("/topics"), priority: 0.9 },
    { url: absolute("/glossary"), priority: 0.8 },
    { url: absolute("/map"), priority: 0.7 },
    { url: absolute("/play"), priority: 0.5 },
    { url: absolute("/play/wallet"), priority: 0.6 },
    { url: absolute("/contribute"), priority: 0.4 },
  ];
  const topics: MetadataRoute.Sitemap = getPublishedTopics().map((t) => ({
    url: absolute(`/topics/${t.slug}`),
    lastModified: t.lastReviewed ?? LAUNCH_REVIEW,
    priority: 0.8,
  }));
  return [...pages, ...topics];
}
