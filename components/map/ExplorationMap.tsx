"use client";

import { IconAdd, IconArrowLeft, IconArrowRight, IconRefresh, IconSubtract } from "@/components/icons";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { CategoryId } from "@/content/types";
import type { GraphEdge, GraphNode } from "@/lib/content";
import { ATLAS_RADIUS, atlasLayout, bounds, curvedEdge, focusLayout, neighbours, type Placed } from "@/lib/graph-layout";
import { edgeStyle, relationLabel, RELATION_LABELS } from "@/lib/relations";
import { EdgeLegend } from "@/components/EdgeLegend";
import { uniqueTrail, useTrail } from "@/lib/trail";

type Mode = "focus" | "atlas";
interface View {
  x: number;
  y: number;
  k: number;
}
interface Props {
  nodes: GraphNode[];
  edges: GraphEdge[];
  categories: { id: CategoryId; name: string }[];
  initialFocus: string;
}

const DURATION = 520;
const ease = (t: number) => 1 - Math.pow(1 - t, 4);

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ====================================================================== */

export function ExplorationMap(props: Props) {
  const { nodes, edges, initialFocus } = props;
  const byslug = useMemo(() => new Map(nodes.map((n) => [n.slug, n])), [nodes]);
  const [focus, setFocusState] = useState(initialFocus);
  const [origin] = useState(initialFocus);
  const [history, setHistory] = useState<string[]>([]);
  const [mode, setMode] = useState<Mode>("focus");
  const [showSecond, setShowSecond] = useState(false);

  const focusRef = useRef(initialFocus);
  const setFocus = useCallback(
    (slug: string, opts: { push?: boolean } = {}) => {
      if (!byslug.has(slug)) return;
      const prev = focusRef.current;
      if (prev !== slug && opts.push !== false) setHistory((h) => [...h, prev].slice(-30));
      focusRef.current = slug;
      setFocusState(slug);
      setMode("focus");
    },
    [byslug],
  );

  // Keep the URL shareable without triggering navigation.
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("focus", focus);
    window.history.replaceState(window.history.state, "", url);
  }, [focus]);

  const goBack = useCallback(() => {
    if (!history.length) return;
    const prev = history[history.length - 1];
    setHistory(history.slice(0, -1));
    focusRef.current = prev;
    setFocusState(prev);
    setMode("focus");
  }, [history]);

  return (
    <>
      <div className="hidden lg:block">
        <DesktopMap
          {...props}
          byslug={byslug}
          focus={focus}
          origin={origin}
          mode={mode}
          setMode={setMode}
          showSecond={showSecond}
          setShowSecond={setShowSecond}
          setFocus={setFocus}
          history={history}
          goBack={goBack}
        />
      </div>
      <div className="lg:hidden">
        <MobileExplorer
          nodes={nodes}
          edges={edges}
          byslug={byslug}
          focus={focus}
          origin={origin}
          setFocus={setFocus}
          history={history}
          goBack={goBack}
        />
      </div>
    </>
  );
}

/* ============================== Desktop =============================== */

function DesktopMap({
  nodes,
  edges,
  categories,
  byslug,
  focus,
  origin,
  mode,
  setMode,
  showSecond,
  setShowSecond,
  setFocus,
  history,
  goBack,
}: Props & {
  byslug: Map<string, GraphNode>;
  focus: string;
  origin: string;
  mode: Mode;
  setMode: (m: Mode) => void;
  showSecond: boolean;
  setShowSecond: (v: boolean) => void;
  setFocus: (s: string, o?: { push?: boolean }) => void;
  history: string[];
  goBack: () => void;
}) {
  const router = useRouter();
  const trail = useTrail();
  const visited = useMemo(() => new Set(trail), [trail]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [hover, setHover] = useState<string | null>(null);
  const [kbNode, setKbNode] = useState<string | null>(null);

  /* ---------- target layout ---------- */
  const targets = useMemo(() => {
    if (mode === "atlas") {
      return atlasLayout(nodes, categories.map((c) => c.id));
    }
    return focusLayout(focus, edges, showSecond);
  }, [mode, focus, showSecond, nodes, edges, categories]);

  /* ---------- animated positions + view ---------- */
  const posRef = useRef<Map<string, Placed & { o: number }>>(new Map());
  const viewRef = useRef<View>({ x: 0, y: 0, k: 1 });
  const [, setTick] = useState(0);
  const animRef = useRef<number | null>(null);

  const fitView = useCallback(
    (placed: Map<string, { x: number; y: number }>): View => {
      const b = bounds(placed.values());
      // Labels keep a constant on-screen size whatever the zoom, so reserve room for them
      // in screen pixels (not graph units); otherwise edge labels get cut off on narrow canvases.
      const padX = 150;
      const padY = 70;
      const bw = Math.max(1, b.maxX - b.minX);
      const bh = Math.max(1, b.maxY - b.minY);
      const k = Math.max(0.25, Math.min((size.w - padX * 2) / bw, (size.h - padY * 2) / bh, 1.35));
      return { x: -((b.minX + b.maxX) / 2) * k, y: -((b.minY + b.maxY) / 2) * k, k };
    },
    [size],
  );

  const animateTo = useCallback(
    (nextPos: Map<string, Placed>, nextView: View, spawnFrom?: { x: number; y: number }) => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      const fromPos = new Map(posRef.current);
      const fromView = { ...viewRef.current };
      const start = performance.now();
      const instant = prefersReducedMotion() || fromPos.size === 0;

      const frame = (now: number) => {
        const t = instant ? 1 : Math.min(1, (now - start) / DURATION);
        const e = ease(t);
        const out = new Map<string, Placed & { o: number }>();
        for (const [slug, to] of nextPos) {
          const from = fromPos.get(slug) ?? { ...to, ...(spawnFrom ?? to), o: 0 };
          out.set(slug, {
            ...to,
            x: from.x + (to.x - from.x) * e,
            y: from.y + (to.y - from.y) * e,
            o: from.o + (1 - from.o) * e,
          });
        }
        posRef.current = out;
        viewRef.current = {
          x: fromView.x + (nextView.x - fromView.x) * e,
          y: fromView.y + (nextView.y - fromView.y) * e,
          k: fromView.k + (nextView.k - fromView.k) * e,
        };
        setTick((n) => n + 1);
        if (t < 1) animRef.current = requestAnimationFrame(frame);
        else animRef.current = null;
      };
      animRef.current = requestAnimationFrame(frame);
    },
    [],
  );

  // Re-layout whenever the target layout changes.
  const prevFocus = useRef(focus);
  useEffect(() => {
    if (!size.w) return; // wait for the canvas to be measured; the first fit happens below
    const spawn = posRef.current.get(prevFocus.current) ?? posRef.current.get(focus);
    prevFocus.current = focus;
    animateTo(targets, fitView(targets), spawn ? { x: spawn.x, y: spawn.y } : undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targets]);

  // Track container size.
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.max(320, width), h: Math.max(320, height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // First placement (instant, once measured) and refit on resize.
  useEffect(() => {
    if (!size.w) return;
    animateTo(targets, fitView(targets));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w, size.h]);

  useEffect(() => () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
  }, []);

  /* ---------- view controls ---------- */
  const setView = useCallback((v: View, animate = true) => {
    if (animate) animateTo(new Map(posRef.current), v);
    else {
      viewRef.current = v;
      setTick((n) => n + 1);
    }
  }, [animateTo]);

  const zoomBy = useCallback(
    (factor: number, cx = 0, cy = 0, animate = true) => {
      const v = viewRef.current;
      const k = Math.min(3, Math.max(0.25, v.k * factor));
      const f = k / v.k;
      // keep the point (cx, cy) relative to the centre fixed
      setView({ x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f, k }, animate);
    },
    [setView],
  );
  const fit = useCallback(() => setView(fitView(posRef.current)), [setView, fitView]);
  const reset = useCallback(() => {
    const f = posRef.current.get(mode === "atlas" ? "" : focus);
    setView({ x: f ? -f.x : 0, y: f ? -f.y : 0, k: 1 });
  }, [setView, focus, mode]);

  // Wheel zoom (non-passive so we can prevent page scroll).
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const cx = e.clientX - rect.left - rect.width / 2;
      const cy = e.clientY - rect.top - rect.height / 2;
      zoomBy(Math.exp(-e.deltaY * 0.0015), cx, cy, false);
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [zoomBy]);

  // Drag to pan.
  const drag = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const onPointerDown = (e: ReactPointerEvent<SVGRectElement>) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, vx: viewRef.current.x, vy: viewRef.current.y, moved: false };
    setDragging(true);
  };
  const onPointerMove = (e: ReactPointerEvent<SVGRectElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 2) d.moved = true;
    setView({ x: d.vx + dx, y: d.vy + dy, k: viewRef.current.k }, false);
  };
  const onPointerUp = () => {
    drag.current = null;
    setDragging(false);
  };

  const onCanvasKey = (e: ReactKeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const v = viewRef.current;
    const step = 80;
    const map: Record<string, () => void> = {
      ArrowLeft: () => setView({ ...v, x: v.x + step }),
      ArrowRight: () => setView({ ...v, x: v.x - step }),
      ArrowUp: () => setView({ ...v, y: v.y + step }),
      ArrowDown: () => setView({ ...v, y: v.y - step }),
      "+": () => zoomBy(1.25),
      "=": () => zoomBy(1.25),
      "-": () => zoomBy(0.8),
      "0": reset,
      f: fit,
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  };

  /* ---------- derived view data ---------- */
  const pos = posRef.current;
  const view = viewRef.current;
  const active = hover ?? kbNode;
  const activeNeighbours = useMemo(
    () => (active ? new Set(neighbours(active, edges).map((n) => n.slug)) : null),
    [active, edges],
  );

  const degreeOf = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of edges) {
      m.set(e.from, (m.get(e.from) ?? 0) + 1);
      m.set(e.to, (m.get(e.to) ?? 0) + 1);
    }
    return m;
  }, [edges]);
  /** Bigger dots for topics that connect to more of the collection. */
  const nodeRadius = (slug: string, ring: number) => {
    if (mode === "focus" && slug === focus) return 12;
    const d = degreeOf.get(slug) ?? 3;
    return ring === 2 ? 3 + d * 0.35 : 4 + d * 0.62;
  };
  const visibleEdges = edges.filter((e) => pos.has(e.from) && pos.has(e.to));
  const focusNode = byslug.get(focus)!;
  const focusConnections = neighbours(focus, edges)
    .map((n) => ({
      node: byslug.get(n.slug)!,
      label: relationLabel(n.edge.type, n.edge.from === focus),
      order: RELATION_LABELS[n.edge.type].order,
      note: n.edge.note,
    }))
    .sort((a, b) => a.order - b.order);

  const activate = (slug: string) => {
    if (mode === "focus" && slug === focus) router.push(`/topics/${slug}`);
    else setFocus(slug);
  };

  /* ---------- render ---------- */
  return (
    <div className="grid h-[calc(100dvh-4rem)] grid-cols-[1fr_380px] border-b-[0.5px] border-rule">
      {/* Canvas */}
      <div ref={wrapRef} className="relative min-w-0 overflow-hidden bg-paper">
        <svg
          ref={svgRef}
          width={size.w}
          height={size.h}
          className={`block select-none outline-none ${dragging ? "cursor-grabbing" : "cursor-grab"} focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent`}
          tabIndex={0}
          role="application"
          aria-roledescription="exploration map"
          aria-label={`Exploration map${mode === "focus" ? `, centred on ${focusNode.shortTitle}` : ", showing every topic"}. Use Tab to move between topics, Enter to select. On the canvas, arrow keys pan, plus and minus zoom, 0 resets, F fits.`}
          onKeyDown={onCanvasKey}
        >
          <defs>
            <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="var(--paper-3)" />
            </pattern>
            <marker id="m-ink" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M0 0 L10 5 L0 10 Z" fill="var(--ink)" />
            </marker>
            <marker id="m-accent" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M0 0 L10 5 L0 10 Z" fill="var(--accent)" />
            </marker>
          </defs>
          <rect
            width={size.w}
            height={size.h}
            fill="url(#dots)"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          />
          <g transform={`translate(${size.w / 2 + view.x} ${size.h / 2 + view.y}) scale(${view.k})`}>
            {/* rings */}
            {mode === "focus" && (
              <g aria-hidden="true">
                {[1, 2].map((ring) => {
                  const r = [...pos.values()].find((p) => p.ring === ring);
                  if (!r) return null;
                  const rad = Math.hypot(r.x - (pos.get(focus)?.x ?? 0), r.y - (pos.get(focus)?.y ?? 0));
                  return <circle key={ring} cx={pos.get(focus)?.x ?? 0} cy={pos.get(focus)?.y ?? 0} r={rad} fill="none" stroke="var(--rule)" strokeDasharray="3 6" />;
                })}
              </g>
            )}

            {/* atlas category labels */}
            {mode === "atlas" &&
              categories.map((c, i) => {
                const a = -Math.PI / 2 + (i / categories.length) * Math.PI * 2;
                return (
                  <text key={c.id} x={Math.cos(a) * (ATLAS_RADIUS - 165)} y={Math.sin(a) * (ATLAS_RADIUS - 165)} textAnchor="middle" dominantBaseline="middle" className="font-mono uppercase" fontSize="11" letterSpacing="0.08em" fill="var(--ink-3)" stroke="var(--paper)" strokeWidth={5} paintOrder="stroke" aria-hidden="true">
                    {c.name}
                  </text>
                );
              })}

            {/* edges */}
            <g aria-hidden="true">
              {visibleEdges.map((e) => {
                const a = pos.get(e.from)!;
                const b = pos.get(e.to)!;
                const touchesFocus = mode === "focus" && (e.from === focus || e.to === focus);
                const touchesActive = active && (e.from === active || e.to === active);
                const dim = active && !touchesActive;
                const o = Math.min(a.o, b.o);
                // Line grammar (solid / dashed with arrow / dotted) is shown where it can be read:
                // on the focus's own edges, and on whatever is highlighted.
                const styled = touchesFocus || touchesActive;
                const st = edgeStyle(e.type);
                const kScale = 1 / Math.sqrt(view.k);
                let d: string;
                if (mode === "atlas" && !styled) {
                  d = curvedEdge(a, b);
                } else {
                  // Stop short of the target dot so arrowheads stay visible.
                  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
                  const trim = nodeRadius(e.to, b.ring) + 4;
                  const start = nodeRadius(e.from, a.ring) + 2;
                  const ux = (b.x - a.x) / len;
                  const uy = (b.y - a.y) / len;
                  d = `M${a.x + ux * start},${a.y + uy * start} L${b.x - ux * trim},${b.y - uy * trim}`;
                }
                return (
                  <path
                    key={`${e.from}-${e.to}`}
                    d={d}
                    fill="none"
                    stroke={touchesActive ? "var(--accent)" : "var(--ink)"}
                    strokeOpacity={o * (touchesActive ? 0.95 : touchesFocus ? 0.7 : dim ? 0.05 : mode === "atlas" ? 0.16 : 0.12)}
                    strokeWidth={(styled ? st.width : 1) * kScale}
                    strokeDasharray={styled ? st.dash : undefined}
                    strokeLinecap="round"
                    markerEnd={styled && st.arrow ? (touchesActive ? "url(#m-accent)" : "url(#m-ink)") : undefined}
                  />
                );
              })}
            </g>

            {/* relationship labels on the focus's edges */}
            {mode === "focus" && (
              <g aria-hidden="true">
                {visibleEdges
                  .filter((e) => e.from === focus || e.to === focus)
                  .map((e) => {
                    const other = e.from === focus ? e.to : e.from;
                    const a = pos.get(focus)!;
                    const b = pos.get(other)!;
                    const t = 0.52;
                    const x = a.x + (b.x - a.x) * t;
                    const y = a.y + (b.y - a.y) * t;
                    const label = relationLabel(e.type, e.from === focus).toLowerCase();
                    const w = label.length * 6.1 + 10;
                    const hot = active === other;
                    return (
                      <g key={`l-${e.from}-${e.to}`} opacity={Math.min(a.o, b.o)} transform={`translate(${x} ${y}) scale(${1 / Math.max(0.8, view.k)})`}>
                        <rect x={-w / 2} y={-9} width={w} height={18} fill={hot ? "var(--accent)" : "var(--paper)"} stroke={hot ? "var(--accent)" : "var(--rule)"} />
                        <text textAnchor="middle" y={4} className="font-mono" fontSize="10.5" fill={hot ? "var(--on-accent)" : "var(--ink-2)"}>
                          {label}
                        </text>
                      </g>
                    );
                  })}
              </g>
            )}

            {/* nodes */}
            {[...pos.entries()].map(([slug, p]) => {
              const n = byslug.get(slug);
              if (!n) return null;
              const isFocus = mode === "focus" && slug === focus;
              const isActive = active === slug;
              const dim = active && !isActive && !activeNeighbours?.has(slug) && !isFocus;
              const r = isFocus ? 12 : nodeRadius(slug, p.ring);
              const cos = Math.cos(p.angle);
              const sin = Math.sin(p.angle);
              const anchor = isFocus ? "middle" : cos > 0.35 ? "start" : cos < -0.35 ? "end" : "middle";
              const lx = isFocus ? 0 : anchor === "start" ? r + 8 : anchor === "end" ? -(r + 8) : 0;
              const ly = isFocus ? r + 24 : anchor === "middle" ? (sin > 0 ? r + 18 : -(r + 10)) : 4.5;
              const labelSize = (isFocus ? 17 : p.ring === 2 ? 12 : 14) / Math.max(0.85, Math.min(view.k, 1.2));
              const wasVisited = visited.has(slug);
              return (
                <g
                  key={slug}
                  transform={`translate(${p.x} ${p.y})`}
                  opacity={p.o * (dim ? 0.25 : 1)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${n.shortTitle}${isFocus ? ", current centre. Press Enter to read this topic" : ". Press Enter to centre the map here"}${wasVisited ? ". Visited" : ""}`}
                  className="cursor-pointer outline-none"
                  onPointerEnter={() => setHover(slug)}
                  onPointerLeave={() => setHover((h) => (h === slug ? null : h))}
                  onFocus={(e) => {
                    // Only keyboard focus highlights a node; a mouse click shouldn't leave the map dimmed.
                    if (e.currentTarget.matches(":focus-visible")) setKbNode(slug);
                  }}
                  onBlur={() => setKbNode((k) => (k === slug ? null : k))}
                  onClick={() => activate(slug)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      activate(slug);
                    }
                  }}
                >
                  {/* generous invisible hit area */}
                  <circle r={22} fill="transparent" />
                  {kbNode === slug && <circle r={r + 7} fill="none" stroke="var(--accent)" strokeWidth={2} />}
                  {wasVisited && !isFocus && <circle r={r + 4} fill="none" stroke="var(--ink)" strokeOpacity={0.35} />}
                  <circle
                    r={isActive && !isFocus ? r + 2 : r}
                    fill={isFocus ? "var(--accent)" : isActive ? "var(--ink)" : p.ring === 2 ? "var(--paper)" : "var(--ink)"}
                    stroke={isFocus ? "var(--accent)" : "var(--ink)"}
                    strokeWidth={1.5}
                    style={{ transition: "r 160ms var(--ease-out)" }}
                  />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={anchor}
                    fontSize={labelSize}
                    fontWeight={isFocus || isActive ? 600 : 450}
                    fill={isActive ? "var(--accent)" : p.ring === 2 ? "var(--ink-2)" : "var(--ink)"}
                    stroke="var(--paper)"
                    strokeWidth={4}
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    style={{ letterSpacing: "-0.01em" }}
                  >
                    {n.shortTitle}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Mode + disclosure (top left) */}
        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-3">
          <div role="radiogroup" aria-label="Map view" className="flex border-[0.5px] border-rule bg-paper shadow-float">
            {(["focus", "atlas"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => setMode(m)}
                className={`press px-3.5 py-2 text-[13px] ${mode === m ? "bg-ink text-paper" : "hover:bg-paper-3"}`}
              >
                {m === "focus" ? "Around a topic" : "Everything"}
              </button>
            ))}
          </div>
          {mode === "focus" && (
            <label className="flex cursor-pointer items-center gap-2 border-[0.5px] border-rule bg-paper px-3 py-2 text-[13px] shadow-float">
              <input type="checkbox" checked={showSecond} onChange={(e) => setShowSecond(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
              Show topics two steps away
            </label>
          )}
        </div>

        {/* Zoom controls (bottom left) */}
        <div className="absolute bottom-4 left-4 flex items-stretch border-[0.5px] border-rule bg-paper shadow-float" role="toolbar" aria-label="Zoom controls">
          <CtrlButton label="Zoom out" onClick={() => zoomBy(0.8)}><IconSubtract /></CtrlButton>
          <span className="meta grid w-14 place-items-center border-x-[0.5px] border-rule text-ink-2" aria-live="polite">
            {Math.round(view.k * 100)}%
          </span>
          <CtrlButton label="Zoom in" onClick={() => zoomBy(1.25)}><IconAdd /></CtrlButton>
          <CtrlButton label="Fit everything in view" onClick={fit} wide>Fit</CtrlButton>
          <CtrlButton label="Reset view" onClick={reset} wide>Reset</CtrlButton>
        </div>

        {/* Legend (bottom right) */}
        <div className="pointer-events-none absolute bottom-4 right-4 hidden items-center gap-4 border-[0.5px] border-rule bg-paper/90 px-3 py-2 xl:flex" aria-hidden="true">
          <span className="flex items-center gap-1.5 text-[12px] text-ink-2"><span className="h-2.5 w-2.5 rounded-full bg-accent" /> centre</span>
          <span className="flex items-center gap-1.5 text-[12px] text-ink-2"><span className="h-2.5 w-2.5 rounded-full outline outline-1 outline-offset-2 outline-ink/40 bg-ink" /> visited</span>
          <span className="text-[12px] text-ink-3">scroll to zoom · drag to pan</span>
        </div>
      </div>

      {/* Side panel */}
      <aside className="flex min-h-0 flex-col border-l-[0.5px] border-rule bg-paper" aria-label="Selected topic">
        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          <div className="flex min-h-9 flex-wrap gap-2">
            {history.length > 0 && (
              <button type="button" onClick={goBack} className="press border-[0.5px] border-rule px-3 py-1.5 text-[13px] hover:border-ink">
                <IconArrowLeft /> {byslug.get(history[history.length - 1])?.shortTitle}
              </button>
            )}
            {focus !== origin && (
              <button type="button" onClick={() => setFocus(origin)} className="press border-[0.5px] border-rule px-3 py-1.5 text-[13px] hover:border-ink">
                Return to {byslug.get(origin)?.shortTitle}
              </button>
            )}
          </div>

          <p className="kicker mt-6 text-accent">{categories.find((c) => c.id === focusNode.category)?.name}</p>
          <h1 className="display mt-3 text-[2.25rem] leading-[1]">{focusNode.title}</h1>
          <p className="mt-4 font-serif text-[1.0625rem] leading-relaxed text-ink-2">{focusNode.shortDescription}</p>
          <Link
            href={`/topics/${focus}`}
            className="press group mt-6 flex items-center justify-between bg-ink px-4 py-3 text-[15px] font-medium text-paper bloom"
          >
            Read this topic · {focusNode.readingTime} min <IconArrowRight className="arrow" />
          </Link>

          <h2 className="mt-10 text-[15px] font-semibold">Connections</h2>
          <p className="mt-1 text-[13px] text-ink-3">Select one to move the map there.</p>
          <ul className="mt-3 border-t-[0.5px] border-rule">
            {focusConnections.map((c) => (
              <li key={c.node.slug} className="border-b-[0.5px] border-rule">
                <button
                  type="button"
                  onClick={() => setFocus(c.node.slug)}
                  onPointerEnter={() => setHover(c.node.slug)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(c.node.slug)}
                  onBlur={() => setHover(null)}
                  className="group grid w-full grid-cols-[1fr_auto] items-start gap-x-3 py-2.5 text-left"
                >
                  <span className="meta text-ink-3">{c.label}</span>
                  <IconArrowRight className="arrow row-span-2 pt-1 text-ink-3 group-hover:text-accent" />
                  <span className="text-[15px] font-medium leading-snug group-hover:text-accent">{c.node.shortTitle}</span>
                  <span className="col-span-2 mt-0.5 text-[12.5px] leading-snug text-ink-3">{c.note}</span>
                </button>
              </li>
            ))}
          </ul>

          <h2 className="mt-10 text-[15px] font-semibold">Reading the lines</h2>
          <EdgeLegend className="mt-3" />

          <TrailList byslug={byslug} onPick={setFocus} />
        </div>
        <p className="border-t-[0.5px] border-rule px-6 py-3 text-[12px] leading-snug text-ink-3">
          Click a topic to centre it. Click the centre again to read it.
        </p>
      </aside>
    </div>
  );
}

function CtrlButton({ label, onClick, children, wide }: { label: string; onClick: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`press grid h-10 place-items-center text-[15px] hover:bg-paper-3 ${wide ? "border-l-[0.5px] border-rule px-3 text-[13px]" : "w-10"}`}
    >
      {children}
    </button>
  );
}

function TrailList({ byslug, onPick }: { byslug: Map<string, GraphNode>; onPick: (s: string) => void }) {
  const trail = uniqueTrail(useTrail()).filter((s) => byslug.has(s)).slice(-8).reverse();
  if (!trail.length) return null;
  return (
    <div className="mt-10">
      <h2 className="text-[15px] font-semibold">Your trail</h2>
      <p className="mt-1 text-[13px] text-ink-3">Topics you have read in this session.</p>
      <ol className="mt-3 flex flex-wrap gap-1.5">
        {trail.map((s) => (
          <li key={s}>
            <button type="button" onClick={() => onPick(s)} className="press border-[0.5px] border-rule px-2.5 py-1.5 text-[13px] hover:border-ink">
              {byslug.get(s)!.shortTitle}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* =============================== Mobile =============================== */
/**
 * On small screens a pannable canvas is a chore. Instead: a fixed radial view
 * of the focus and its direct connections, plus a tappable list grouped by
 * relationship. Tapping re-centres; the topic is one tap away.
 */
function MobileExplorer({
  edges,
  byslug,
  focus,
  origin,
  setFocus,
  history,
  goBack,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  byslug: Map<string, GraphNode>;
  focus: string;
  origin: string;
  setFocus: (s: string) => void;
  history: string[];
  goBack: () => void;
}) {
  const node = byslug.get(focus)!;
  const nbs = neighbours(focus, edges)
    .map((n) => ({
      node: byslug.get(n.slug)!,
      label: relationLabel(n.edge.type, n.edge.from === focus),
      order: RELATION_LABELS[n.edge.type].order,
    }))
    .sort((a, b) => a.order - b.order);
  const groups = new Map<string, typeof nbs>();
  for (const n of nbs) groups.set(n.label, [...(groups.get(n.label) ?? []), n]);

  const R = 84;
  const topRef = useRef<HTMLDivElement>(null);
  const pick = (s: string) => {
    setFocus(s);
    topRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  };

  return (
    <div ref={topRef} className="mx-auto max-w-2xl px-4 pb-10 pt-6 md:px-8">
      <div className="flex min-h-9 flex-wrap gap-2">
        {history.length > 0 && (
          <button type="button" onClick={goBack} className="press border-[0.5px] border-rule px-3 py-2 text-[13px]">
            <IconArrowLeft /> {byslug.get(history[history.length - 1])?.shortTitle}
          </button>
        )}
        {focus !== origin && (
          <button type="button" onClick={() => setFocus(origin)} className="press border-[0.5px] border-rule px-3 py-2 text-[13px]">
            Return to {byslug.get(origin)?.shortTitle}
          </button>
        )}
      </div>

      <svg viewBox="-195 -150 390 300" className="mx-auto mt-4 h-auto w-full max-w-md" aria-hidden="true">
        <circle r={R} fill="none" stroke="var(--rule)" strokeDasharray="3 6" />
        {nbs.map((n, i) => {
          const a = -Math.PI / 2 + (i / nbs.length) * Math.PI * 2;
          return <line key={n.node.slug} x1={0} y1={0} x2={Math.cos(a) * R} y2={Math.sin(a) * R} stroke="var(--ink)" strokeOpacity={0.3} />;
        })}
        {nbs.map((n, i) => {
          const a = -Math.PI / 2 + (i / nbs.length) * Math.PI * 2;
          const x = Math.cos(a) * R;
          const y = Math.sin(a) * R;
          const c = Math.cos(a);
          const anchor = c > 0.3 ? "start" : c < -0.3 ? "end" : "middle";
          const lines = wrapLabel(n.node.shortTitle);
          const lx = anchor === "start" ? 10 : anchor === "end" ? -10 : 0;
          const ly = anchor === "middle" ? (Math.sin(a) > 0 ? 22 : -10 - (lines.length - 1) * 15) : 4.5 - (lines.length - 1) * 7.5;
          return (
            <g key={n.node.slug} transform={`translate(${x} ${y})`}>
              <circle r={6} fill="var(--ink)" />
              <text x={lx} y={ly} textAnchor={anchor} fontSize="13" fill="var(--ink)" stroke="var(--paper)" strokeWidth={4} paintOrder="stroke">
                {lines.map((l, j) => (
                  <tspan key={j} x={lx} dy={j === 0 ? 0 : 15}>{l}</tspan>
                ))}
              </text>
            </g>
          );
        })}
        <circle r={11} fill="var(--accent)" />
      </svg>

      <p className="kicker mt-2 text-accent">Centre</p>
      <h1 className="display mt-2 text-[2.25rem] leading-[1]">{node.title}</h1>
      <p className="mt-3 font-serif text-[1.0625rem] leading-relaxed text-ink-2">{node.shortDescription}</p>
      <Link href={`/topics/${focus}`} className="press group mt-5 flex items-center justify-between bg-ink px-4 py-3.5 text-[15px] font-medium text-paper bloom">
        Read this topic · {node.readingTime} min <IconArrowRight className="arrow" />
      </Link>

      <h2 className="mt-10 text-[15px] font-semibold">Move to a connected topic</h2>
      <div className="mt-4 space-y-6">
        {[...groups.entries()].map(([label, list]) => (
          <div key={label}>
            <h3 className="meta text-ink-3">{label}</h3>
            <ul className="mt-2 border-t-[0.5px] border-rule">
              {list.map((n) => (
                <li key={n.node.slug} className="border-b-[0.5px] border-rule">
                  <button type="button" onClick={() => pick(n.node.slug)} className="flex min-h-12 w-full items-center justify-between gap-3 py-2 text-left text-[16px] font-medium">
                    {n.node.shortTitle}
                    <IconRefresh className="text-ink-3" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Split a long label across two lines at the space closest to its middle. */
function wrapLabel(label: string): string[] {
  if (label.length <= 11 || !label.includes(" ")) return [label];
  const mid = label.length / 2;
  let best = -1;
  for (let i = 0; i < label.length; i++) {
    if (label[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  }
  return [label.slice(0, best), label.slice(best + 1)];
}
