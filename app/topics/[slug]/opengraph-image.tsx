import { getCategory, getPublishedTopics, getTopic } from "@/lib/content";
import { OG_SIZE, shareCard, stillFor } from "@/lib/og";
import { SITE_NAME } from "@/lib/site";

export const alt = SITE_NAME;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getPublishedTopics().map((t) => ({ slug: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return shareCard({ title: SITE_NAME, body: "" });
  return shareCard({
    title: topic.title,
    body: topic.shortDescription,
    kicker: getCategory(topic.category).name,
    still: topic.image ? await stillFor(slug) : undefined,
  });
}
