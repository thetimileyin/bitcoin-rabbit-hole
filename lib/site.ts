import type { Metadata } from "next";

/** Project-wide settings. */

export const REPO_URL = "https://github.com/thetimileyin/bitcoin-rabbit-hole";

/** Date every topic was first reviewed, used when a topic has no `lastReviewed`. */
export const LAUNCH_REVIEW = "2026-12-05";

export type IssueTemplate = "correction" | "source" | "connection" | "topic";

/**
 * Link to a GitHub issue form with fields filled in.
 * GitHub issue forms accept query parameters named after each field's `id`.
 */
export function issueUrl(template: IssueTemplate, fields: Record<string, string> = {}, title?: string): string {
  const params = new URLSearchParams({ template: `${template}.yml` });
  if (title) params.set("title", title);
  for (const [k, v] of Object.entries(fields)) params.set(k, v);
  return `${REPO_URL}/issues/new?${params.toString()}`;
}

export function formatReviewDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Compact day/month/year, e.g. 2026-12-05 → 05/12/26. */
export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y.slice(2)}`;
}

/* Public address and link previews. */

export const SITE_NAME = "Bitcoin Rabbit Hole";
export const SITE_DESCRIPTION =
  "Explore Bitcoin through the ideas, people, technology and stories that make it fascinating.";

/**
 * The site's public address, used for canonical links, link previews, the sitemap and robots.txt.
 * Set NEXT_PUBLIC_SITE_URL once you have a domain. On Vercel, the production address is used until then.
 */
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
);

const SITE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME };

export const absolute = (path: string) => new URL(path, SITE_URL).toString();

/** Title, description, canonical link and link-preview text and image for one page. */
export function pageMeta({
  title,
  description,
  path,
  article = false,
}: {
  title: string;
  description: string;
  path: string;
  article?: boolean;
}): Metadata {
  const image = article ? {} : { images: SITE_IMAGE };
  return {
    title,
    description,
    alternates: { canonical: path },
    // A page's own openGraph replaces the layout's, image included, so other pages name the site card here.
    // Topic pages (articles) leave it out: their own opengraph-image file fills it in.
    openGraph: { title, description, url: path, siteName: SITE_NAME, type: article ? "article" : "website", locale: "en_GB", ...image },
    twitter: { card: "summary_large_image", title, description, ...image },
  };
}
