import type { RelationType } from "@/content/types";

/** Display labels for each relationship, read from either end of the edge. */
export const RELATION_LABELS: Record<
  RelationType,
  { forward: string; inverse: string; order: number }
> = {
  "built-on": { forward: "Built on", inverse: "Foundation for", order: 0 },
  "leads-to": { forward: "Leads to", inverse: "Follows from", order: 1 },
  explains: { forward: "Explains", inverse: "Explained by", order: 2 },
  "predecessor-of": { forward: "Historical predecessor of", inverse: "Preceded by", order: 3 },
  "contrasts-with": { forward: "Contrasts with", inverse: "Contrasts with", order: 4 },
  "related-to": { forward: "Related to", inverse: "Related to", order: 5 },
};

export function relationLabel(type: RelationType, outgoing: boolean): string {
  return outgoing ? RELATION_LABELS[type].forward : RELATION_LABELS[type].inverse;
}
