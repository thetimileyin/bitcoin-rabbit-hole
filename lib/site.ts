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
