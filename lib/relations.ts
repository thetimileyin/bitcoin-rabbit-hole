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

/**
 * Visual grammar for connections, shared by every graph in the product.
 * Three families keep it legible at a glance:
 *   foundation  solid line          (built on, historical predecessor of)
 *   direction   dashed with arrow   (leads to, explains)
 *   association dotted              (related to, contrasts with)
 */
export type EdgeFamily = "foundation" | "direction" | "association";

export const EDGE_FAMILY: Record<RelationType, EdgeFamily> = {
  "built-on": "foundation",
  "predecessor-of": "foundation",
  "leads-to": "direction",
  explains: "direction",
  "related-to": "association",
  "contrasts-with": "association",
};

export const EDGE_STYLE: Record<EdgeFamily, { dash?: string; width: number; arrow: boolean; legend: string }> = {
  foundation: { width: 1.6, arrow: false, legend: "built on, or came before" },
  direction: { dash: "7 5", width: 1.3, arrow: true, legend: "leads to, or explains" },
  association: { dash: "1.5 4.5", width: 1.6, arrow: false, legend: "related, or contrasting" },
};

export function edgeStyle(type: RelationType) {
  return EDGE_STYLE[EDGE_FAMILY[type]];
}

export function relationLabel(type: RelationType, outgoing: boolean): string {
  return outgoing ? RELATION_LABELS[type].forward : RELATION_LABELS[type].inverse;
}
