/**
 * Deterministic graph layouts for the exploration map. Pure functions, no DOM.
 *
 * focusLayout: progressive disclosure. The focus topic sits in the centre, its direct
 *   connections on an inner ring (grouped by relationship type), and optionally a second
 *   ring of topics two steps away, each placed near the neighbour that leads to it.
 *
 * atlasLayout: the whole collection, clustered by category around a circle.
 */
import type { CategoryId, RelationType } from "@/content/types";

export interface LayoutNode {
  slug: string;
  category: CategoryId;
}
export interface LayoutEdge {
  from: string;
  to: string;
  type: RelationType;
}
export interface Placed {
  x: number;
  y: number;
  ring: 0 | 1 | 2;
  /** Angle from the centre in radians; used to place labels outward. */
  angle: number;
  /** For ring 2: the ring-1 neighbour it hangs off. */
  parent?: string;
}

const TYPE_ORDER: Record<RelationType, number> = {
  "built-on": 0,
  "predecessor-of": 1,
  explains: 2,
  "leads-to": 3,
  "contrasts-with": 4,
  "related-to": 5,
};

export function neighbours<E extends LayoutEdge>(slug: string, edges: E[]): { slug: string; edge: E }[] {
  const out: { slug: string; edge: E }[] = [];
  for (const e of edges) {
    if (e.from === slug) out.push({ slug: e.to, edge: e });
    else if (e.to === slug) out.push({ slug: e.from, edge: e });
  }
  return out;
}

export function focusLayout(
  focus: string,
  edges: LayoutEdge[],
  showSecond: boolean,
): Map<string, Placed> {
  const placed = new Map<string, Placed>();
  placed.set(focus, { x: 0, y: 0, ring: 0, angle: -Math.PI / 2 });

  const first = neighbours(focus, edges).sort(
    (a, b) => TYPE_ORDER[a.edge.type] - TYPE_ORDER[b.edge.type] || a.slug.localeCompare(b.slug),
  );
  const n1 = first.length;
  const r1 = Math.max(190, n1 * 36);
  first.forEach((nb, i) => {
    const angle = -Math.PI / 2 + (i / Math.max(1, n1)) * Math.PI * 2;
    placed.set(nb.slug, { x: Math.cos(angle) * r1, y: Math.sin(angle) * r1, ring: 1, angle });
  });

  if (showSecond) {
    // Collect second-degree nodes with the ring-1 parent they're reached through.
    const second: { slug: string; parent: string; parentAngle: number }[] = [];
    const seen = new Set(placed.keys());
    for (const nb of first) {
      const p = placed.get(nb.slug)!;
      for (const nn of neighbours(nb.slug, edges)) {
        if (seen.has(nn.slug)) continue;
        seen.add(nn.slug);
        second.push({ slug: nn.slug, parent: nb.slug, parentAngle: p.angle });
      }
    }
    // Spread evenly around the circle, in the order of their parents' angles,
    // so each sits roughly behind the topic that leads to it.
    second.sort((a, b) => a.parentAngle - b.parentAngle || a.slug.localeCompare(b.slug));
    const n2 = second.length;
    const r2 = r1 + Math.max(170, n2 * 9);
    const offset = n2 ? second[0].parentAngle - (0.5 * Math.PI * 2) / Math.max(n2, 1) / 2 : 0;
    second.forEach((s, i) => {
      const angle = offset + (i / Math.max(1, n2)) * Math.PI * 2;
      placed.set(s.slug, { x: Math.cos(angle) * r2, y: Math.sin(angle) * r2, ring: 2, angle, parent: s.parent });
    });
  }
  return placed;
}

export const ATLAS_RADIUS = 330;

/** Edge path that bows toward the centre, so the atlas reads like a constellation. */
const round2 = (n: number) => Math.round(n * 100) / 100;

export function curvedEdge(a: { x: number; y: number }, b: { x: number; y: number }, pull = 0.55): string {
  const mx = round2(((a.x + b.x) / 2) * pull);
  const my = round2(((a.y + b.y) / 2) * pull);
  return `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`;
}

export function atlasLayout(
  nodes: LayoutNode[],
  categoryOrder: CategoryId[],
): Map<string, Placed> {
  const placed = new Map<string, Placed>();
  const R = ATLAS_RADIUS;
  categoryOrder.forEach((cat, ci) => {
    const members = nodes.filter((n) => n.category === cat);
    const a = -Math.PI / 2 + (ci / categoryOrder.length) * Math.PI * 2;
    const cx = Math.cos(a) * R;
    const cy = Math.sin(a) * R;
    const r = members.length <= 2 ? 44 : 30 + members.length * 11;
    members.forEach((m, i) => {
      // Fan members out on the side facing away from the centre.
      const spread = Math.min(Math.PI * 1.5, members.length * 0.62);
      const t = members.length === 1 ? 0 : i / (members.length - 1) - 0.5;
      const ang = a + t * spread;
      placed.set(m.slug, {
        // Rounded: server and browser maths can differ in the last digit, which breaks hydration.
        x: round2(cx + Math.cos(ang) * r * 0.9),
        y: round2(cy + Math.sin(ang) * r * 0.9),
        ring: 1,
        angle: ang,
      });
    });
  });
  return placed;
}

export function bounds(points: Iterable<{ x: number; y: number }>) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  if (!isFinite(minX)) return { minX: -1, minY: -1, maxX: 1, maxY: 1 };
  return { minX, minY, maxX, maxY };
}
