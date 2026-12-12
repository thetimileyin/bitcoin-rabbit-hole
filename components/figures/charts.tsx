"use client";

/**
 * Charts computed from real rules (the issuance schedule) or plain arithmetic
 * (compounding inflation). No hand-drawn curves. Each one starts on a sensible
 * default, so it reads correctly before anyone touches it.
 */

import { useEffect, useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Readout, Slider, capture, chip, fractionAcross, useTween } from "./kit";
import { Tag } from "./Frame";
import { BLOCKS_PER_YEAR, HALVING, LAST_ERA, MAX_SUPPLY, dateAt, heightNow, subsidy, supplyAt } from "./supply";

/* --------------------------- Purchasing power --------------------------- */

const MAX_YEARS = 50;

/**
 * Each currency's central-bank target and a recent official reading.
 * UK: ONS CPI, Oct 2022. US: BLS CPI, Jun 2022. Euro area: Eurostat HICP, Oct 2022.
 * Nigeria: NBS, Dec 2024 (before the 2025 rebasing); CBN band 6 to 9%.
 * Ghana: GSS, Dec 2022; Bank of Ghana target 8%, plus or minus 2.
 */
const CURRENCIES = {
  GBP: { sym: "£", name: "pounds", target: 2, targetLabel: "2%, the target", peak: 11.1, peakLabel: "11.1%, UK, Oct 2022", max: 12 },
  USD: { sym: "$", name: "dollars", target: 2, targetLabel: "2%, the target", peak: 9.1, peakLabel: "9.1%, US, Jun 2022", max: 12 },
  EUR: { sym: "€", name: "euros", target: 2, targetLabel: "2%, the target", peak: 10.6, peakLabel: "10.6%, euro area, Oct 2022", max: 12 },
  NGN: { sym: "₦", name: "naira", target: 9, targetLabel: "9%, top of the target band", peak: 34.8, peakLabel: "34.8%, Nigeria, Dec 2024", max: 40 },
  GHS: { sym: "GH₵", name: "cedis", target: 8, targetLabel: "8%, the target", peak: 54.1, peakLabel: "54.1%, Ghana, Dec 2022", max: 60 },
} as const;
type Currency = keyof typeof CURRENCIES;
const CURRENCY_KEY = "brh:currency";
const EURO_AREA = ["AT", "BE", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES"];

/** The reader's saved choice, else a guess from the browser's language, else pounds. */
function guessCurrency(): Currency {
  try {
    const saved = localStorage.getItem(CURRENCY_KEY);
    if (saved && saved in CURRENCIES) return saved as Currency;
  } catch {
    /* storage blocked: fall through to the guess */
  }
  for (const tag of navigator.languages ?? [navigator.language]) {
    const region = tag.split("-")[1]?.toUpperCase();
    if (region === "GB") return "GBP";
    if (region === "US") return "USD";
    if (region === "NG") return "NGN";
    if (region === "GH") return "GHS";
    if (region && EURO_AREA.includes(region)) return "EUR";
  }
  return "GBP";
}

const pct = (v: number) => `${Number(v.toFixed(1))}%`;

export function PurchasingPower() {
  const [cur, setCur] = useState<Currency>("GBP");
  useEffect(() => setCur(guessCurrency()), []);
  const c = CURRENCIES[cur];
  const money = (v: number) => (v < 0.005 ? `<${c.sym}0.01` : `${c.sym}${v < 10 ? v.toFixed(2) : Math.round(v)}`);
  const [rate, setRate] = useState(5);
  const [years, setYears] = useState(30);
  const [dragging, setDragging] = useState(false);

  // Room on the left for the axis label, which is wider for GH₵.
  const W = 400, H = 240, L = c.sym.length > 1 ? 50 : 34, R = 14, T = 14, B = 30;
  const x = (t: number) => L + (t / MAX_YEARS) * (W - L - R);
  const y = (v: number) => T + (1 - v / 100) * (H - T - B);
  const value = (r: number, t: number) => 100 / Math.pow(1 + r / 100, t);
  const path = (rr: number) =>
    Array.from({ length: MAX_YEARS + 1 }, (_, yr) => `${yr === 0 ? "M" : "L"}${x(yr).toFixed(1)},${y(value(rr, yr)).toFixed(1)}`).join(" ");

  // Sliders and buttons glide; dragging on the chart follows the finger.
  const r = useTween(rate);
  const t = useTween(years, { instant: dragging, duration: 360 });
  const now = value(r, t);
  const doubling = Math.log(2) / Math.log(1 + r / 100);
  const lost = 100 - now;
  const final = value(rate, years);

  function choose(next: Currency) {
    setCur(next);
    setRate((r) => Math.min(r, CURRENCIES[next].max));
    try {
      localStorage.setItem(CURRENCY_KEY, next);
    } catch {
      /* the choice just won't be remembered */
    }
  }

  function pick(e: PointerEvent<SVGSVGElement>) {
    setYears(Math.max(1, Math.round(fractionAcross(e, W, L, R) * MAX_YEARS)));
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span className="meta text-ink-3">What 100 {c.name} buys</span>
        <div role="group" aria-label="Currency" className="flex border-[0.5px] border-rule">
          {(Object.keys(CURRENCIES) as Currency[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === cur}
              aria-label={CURRENCIES[k].name}
              onClick={() => choose(k)}
              className="min-w-9 px-2 py-1.5 font-sans text-[13px] text-ink-2 transition-colors duration-150 aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {CURRENCIES[k].sym}
            </button>
          ))}
        </div>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full cursor-ew-resize touch-pan-y select-none"
        role="img"
        aria-label={`At ${rate}% inflation a year, ${c.sym}100 buys what about ${money(final)} buys today after ${years} years.`}
        onPointerDown={(e) => {
          capture(e);
          setDragging(true);
          pick(e);
        }}
        onPointerMove={(e) => dragging && pick(e)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        <g className="chart-fade">
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--rule)" strokeWidth="0.5" strokeDasharray={v === 0 ? undefined : "2 4"} />
            <text x={L - 6} y={y(v) + 4} textAnchor="end" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">
              {v === 100 ? `${c.sym}100` : v}
            </text>
          </g>
        ))}
        {[0, 10, 20, 30, 40, 50].map((yr) => (
          <text key={yr} x={x(yr)} y={H - 10} textAnchor={yr === 0 ? "start" : yr === 50 ? "end" : "middle"} className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">
            {yr === 0 ? "today" : `${yr} yrs`}
          </text>
        ))}
        </g>

        {/* The central bank's target, for comparison, whenever another rate is chosen. */}
        {rate !== c.target && (
          <g className="chart-fade">
            <path d={path(c.target)} fill="none" stroke="var(--ink-3)" strokeWidth="1" strokeDasharray="3 3" />
            <text
              x={x(MAX_YEARS)}
              y={Math.min(y(0) - 6, y(value(c.target, MAX_YEARS)) + (rate > c.target ? 15 : -7))}
              textAnchor="end"
              className="font-sans"
              fontSize="11"
              fill="var(--ink-3)"
            >
              {c.target}% target
            </text>
          </g>
        )}
        {/* The area you lose, filled between the line and 100. */}
        <path d={`${path(r)} L${x(MAX_YEARS)},${y(100)} Z`} fill="var(--accent)" fillOpacity="0.07" className="chart-area" />
        <path d={path(r)} pathLength={1} fill="none" stroke="var(--accent)" strokeWidth="2" className="chart-draw" />

        <g className="chart-rise">
          <line x1={x(t)} x2={x(t)} y1={y(100)} y2={y(0)} stroke="var(--ink)" strokeWidth="0.5" />
        </g>
        <g className="chart-pop">
          <circle cx={x(t)} cy={y(now)} r="5" fill="var(--accent)" stroke="var(--paper)" strokeWidth="1.5" className="chart-grip" data-held={dragging || undefined} />
        </g>
        <text
          x={x(t) + (t > 38 ? -9 : 9)}
          y={y(now) - 9}
          textAnchor={t > 38 ? "end" : "start"}
          className="chart-rise font-sans tabular-nums"
          fontSize="13"
          fontWeight="600"
          fill="var(--ink)"
        >
          {money(now)}
        </text>
      </svg>

      <div className="mt-4 grid gap-4 @xl:grid-cols-2 @xl:gap-6">
        <Slider
          label="Inflation"
          value={rate}
          shown={`${pct(rate)} a year`}
          min={0.5}
          max={c.max}
          step={0.1}
          valuetext={`${pct(rate)} a year`}
          onChange={setRate}
        />
        <Slider
          label="After"
          value={years}
          shown={`${years} ${years === 1 ? "year" : "years"}`}
          min={1}
          max={MAX_YEARS}
          step={1}
          valuetext={`${years} years`}
          onChange={setYears}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={`${chip} border-rule`} aria-pressed={rate === c.target} onClick={() => setRate(c.target)}>
          {c.targetLabel}
        </button>
        <button type="button" className={`${chip} border-rule`} aria-pressed={rate === c.peak} onClick={() => setRate(c.peak)}>
          {c.peakLabel}
        </button>
      </div>

      <p className="sr-only" aria-live="polite">{`${c.sym}100 then buys about ${money(final)}.`}</p>
      <dl className="mt-4 grid grid-cols-3 gap-[0.5px] bg-rule">
        <Readout label="Then buys" accent>{money(now)}</Readout>
        <Readout label="Lost">{Math.round(lost)}%</Readout>
        <Readout label="Prices double">{doubling < 10 ? doubling.toFixed(1) : Math.round(doubling)} yrs</Readout>
      </dl>
    </div>
  );
}

/* ----------------------------- Supply curve ----------------------------- */

const ERAS_SHOWN = 8;
const H_MAX = ERAS_SHOWN * HALVING;
const YEAR_TICKS = ["2009", "2012", "2016", "2020", "2024", "2028", "2032", "2036", "2040"];
const yearOf = (h: number) => new Date(dateAt(h)).getUTCFullYear();
const btcM = (s: number) => (s === 0 ? "0" : `${(s / 1e14).toFixed(2)}M`);

/** Today's height, set after mount so a statically built page never shows a stale "now". */
function useHeightNow() {
  const [h, setH] = useState(() => 840_000);
  useEffect(() => {
    setH(heightNow());
  }, []);
  return h;
}

export function SupplyCurve() {
  const now = useHeightNow();
  const clip = useId().replace(/:/g, "");
  const [pinned, setPinned] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const target = hover ?? pinned ?? now;
  // Clicks and keys glide; hovering and dragging follow the pointer.
  const h = Math.round(useTween(target, { instant: dragging || hover !== null, duration: 420 }));
  const settled = supplyAt(target);

  const W = 400, H = 240, L = 34, R = 14, T = 18, B = 30;
  const x = (hh: number) => L + (hh / H_MAX) * (W - L - R);
  const y = (s: number) => T + (1 - s / MAX_SUPPLY) * (H - T - B);

  const curve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 200; i++) {
      const hh = (i / 200) * H_MAX;
      pts.push(`${x(hh).toFixed(1)},${y(supplyAt(hh)).toFixed(1)}`);
    }
    return `M${pts.join(" L")}`;
    // x and y depend only on constants
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const supply = supplyAt(h);
  const pct = (supply / MAX_SUPPLY) * 100;
  const era = Math.min(Math.floor(h / HALVING), LAST_ERA + 1);
  const reward = subsidy(era) / 1e8;
  const isNow = target === now;
  const yearStep = BLOCKS_PER_YEAR;

  const toHeight = (e: PointerEvent<SVGSVGElement>) => Math.round(fractionAcross(e, W, L, R) * H_MAX);

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const cur = pinned ?? now;
    const nextHalving = Math.min(H_MAX, (Math.floor(cur / HALVING) + 1) * HALVING);
    const prevHalving = Math.max(0, (Math.ceil(cur / HALVING) - 1) * HALVING);
    const moves: Record<string, number> = {
      ArrowRight: Math.min(H_MAX, cur + yearStep),
      ArrowUp: Math.min(H_MAX, cur + yearStep),
      ArrowLeft: Math.max(0, cur - yearStep),
      ArrowDown: Math.max(0, cur - yearStep),
      PageUp: nextHalving,
      PageDown: prevHalving,
      Home: 0,
      End: H_MAX,
    };
    if (e.key in moves) {
      e.preventDefault();
      setPinned(moves[e.key]);
    }
  }

  return (
    <div>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Year on the supply curve"
        aria-valuemin={2009}
        aria-valuemax={2040}
        aria-valuenow={yearOf(target)}
        aria-valuetext={`${yearOf(target)}: ${btcM(settled)} bitcoin issued, ${((settled / MAX_SUPPLY) * 100).toFixed(1)}% of all there will ever be`}
        onKeyDown={onKey}
        className="outline-none focus-visible:ring-1 focus-visible:ring-accent"
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full cursor-ew-resize touch-pan-y select-none"
          aria-hidden="true"
          onPointerDown={(e) => {
            capture(e);
            setDragging(true);
            setHover(null);
            setPinned(toHeight(e));
          }}
          onPointerMove={(e) => {
            if (dragging) setPinned(toHeight(e));
            else if (e.pointerType === "mouse") setHover(toHeight(e));
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onPointerLeave={() => setHover(null)}
        >
          <g className="chart-fade">
          {[0, 5, 10, 15, 21].map((m) => (
            <g key={m}>
              <line
                x1={L}
                x2={W - R}
                y1={y((m * 1e14 * MAX_SUPPLY) / (21e14))}
                y2={y((m * 1e14 * MAX_SUPPLY) / (21e14))}
                stroke="var(--rule)"
                strokeWidth="0.5"
                strokeDasharray={m === 0 || m === 21 ? undefined : "2 4"}
              />
              <text x={L - 6} y={y((m * 1e14 * MAX_SUPPLY) / 21e14) + 4} textAnchor="end" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">
                {m}M
              </text>
            </g>
          ))}
          {YEAR_TICKS.map((yr, i) =>
            i % 2 === 0 ? (
              <text key={yr} x={x(i * HALVING)} y={H - 10} textAnchor={i === 0 ? "start" : i === ERAS_SHOWN ? "end" : "middle"} className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">
                {yr}
              </text>
            ) : null,
          )}
          {/* Halvings, as faint verticals. */}
          {Array.from({ length: ERAS_SHOWN - 1 }, (_, i) => (
            <line key={i} x1={x((i + 1) * HALVING)} x2={x((i + 1) * HALVING)} y1={y(MAX_SUPPLY)} y2={y(0)} stroke="var(--rule)" strokeWidth="0.5" strokeDasharray="1 3" />
          ))}
          </g>

          {/* Shade what has been issued up to the reading. */}
          <clipPath id={`${clip}-upto`}>
            <rect x={0} y={0} width={x(h)} height={H} />
          </clipPath>
          <path d={`${curve} L${x(H_MAX)},${y(0)} L${x(0)},${y(0)} Z`} fill="var(--ink)" fillOpacity="0.04" className="chart-area" />
          <path d={`${curve} L${x(H_MAX)},${y(0)} L${x(0)},${y(0)} Z`} fill="var(--accent)" fillOpacity="0.1" clipPath={`url(#${clip}-upto)`} className="chart-area" />
          <path d={curve} pathLength={1} fill="none" stroke="var(--ink)" strokeWidth="2" className="chart-draw" />

          {/* Today, always marked. */}
          <g className="chart-rise">
            <line x1={x(now)} x2={x(now)} y1={y(supplyAt(now))} y2={y(0)} stroke="var(--accent)" strokeWidth="0.5" strokeDasharray="2 2" />
            <text x={x(now)} y={y(0) - 6} textAnchor="middle" className="font-sans" fontSize="10" fill="var(--accent)">
              today
            </text>
          </g>
          <circle cx={x(now)} cy={y(supplyAt(now))} r="3" fill="var(--accent)" className="chart-pulse" />
          <circle cx={x(now)} cy={y(supplyAt(now))} r="3" fill="var(--accent)" className="chart-pop" />

          {/* The reading. */}
          <line x1={x(h)} x2={x(h)} y1={y(MAX_SUPPLY)} y2={y(0)} stroke="var(--ink)" strokeWidth="0.5" className="chart-rise" />
          <g className="chart-pop">
            <circle cx={x(h)} cy={y(supply)} r="5" fill={isNow ? "var(--accent)" : "var(--ink)"} stroke="var(--paper)" strokeWidth="1.5" className="chart-grip" data-held={dragging || undefined} />
          </g>
        </svg>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-[0.5px] bg-rule @xl:grid-cols-4">
        <Readout label={isNow ? "Today" : "Around"} accent={isNow}>{yearOf(h)}</Readout>
        <Readout label="Issued">{btcM(supply)} BTC</Readout>
        <Readout label="Of 21M">{pct.toFixed(1)}%</Readout>
        <Readout label="Per block">{reward.toLocaleString("en-US", { maximumFractionDigits: 4 })} BTC</Readout>
      </dl>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-[13px] text-ink-3">Drag across the chart, or use the arrow keys.</p>
        {!isNow && (
          <button type="button" className={`${chip} border-rule`} onClick={() => setPinned(null)}>
            Back to today
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------------------- Supply growth ---------------------------- */

/**
 * How fast each money's supply grows. Bitcoin's rate is protocol fact: the
 * subsidy of each era at ten-minute blocks, over the supply when the era starts.
 * Gold's is mine output over the above-ground stock, about 3,660 t over
 * 216,000 t in 2024, held constant here for comparison.
 */
const GOLD = 1.7;
const SCALE = 5; // per cent a year at full width
const ERAS = [
  { era: 1, label: "2012" },
  { era: 2, label: "2016" },
  { era: 3, label: "2020" },
  { era: 4, label: "2024" },
  { era: 5, label: "2028" },
  { era: 6, label: "2032" },
  { era: 33, label: "2140" },
];
const btcRate = (era: number) => (era > LAST_ERA ? 0 : ((subsidy(era) * BLOCKS_PER_YEAR) / supplyAt(era * HALVING)) * 100);
const pctLabel = (r: number) => (r === 0 ? "zero" : r >= 1 ? `${r.toFixed(1)}%` : `${r.toFixed(r >= 0.1 ? 1 : 2)}%`);

function versusGold(r: number) {
  if (r === 0) return "No new bitcoin at all. Miners are paid only in fees.";
  if (r > GOLD * 1.15) return `About ${(r / GOLD).toFixed(1)} times as fast as gold.`;
  if (r >= GOLD * 0.85) return "About the same pace as gold.";
  return `Gold's supply grows about ${Math.round(GOLD / r)} times as fast.`;
}

export function SupplyGrowth() {
  const [era, setEra] = useState(4);
  const exact = btcRate(era);
  const rate = useTween(exact, { duration: 650 });
  const pick = ERAS.find((e) => e.era === era)!;
  const offScale = exact > SCALE;

  const rows = [
    { name: "Gold", who: "Anyone with a mine, slowly and at great cost", rate: GOLD, label: `about ${GOLD}% a year` },
    { name: "Bitcoin", who: "Nobody: the schedule is fixed in the protocol", rate, label: exact === 0 ? "zero" : `about ${pctLabel(rate)} a year` },
    { name: "Fiat", who: "The central bank, by decision", rate: null, label: "no fixed limit" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <Tag>New supply each year, from</Tag>
        <span className="meta text-ink-3">{era === 4 ? "now" : era > 4 ? "estimated" : ""}</span>
      </div>
      <div role="group" aria-label="Choose a halving era" className="mt-2 grid grid-cols-4 gap-1.5 @xl:grid-cols-7">
        {ERAS.map((e) => (
          <button key={e.era} type="button" className={`${chip} border-rule px-0`} aria-pressed={e.era === era} onClick={() => setEra(e.era)}>
            {e.label}
          </button>
        ))}
      </div>

      <ul className="mt-4 divide-y-[0.5px] divide-rule border-y-[0.5px] border-rule">
        {rows.map((r, i) => (
          <li key={r.name} className="py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="text-[17px] font-semibold tracking-[-0.01em]">{r.name}</p>
              <p className={`font-sans tabular-nums text-[13px] ${r.name === "Bitcoin" ? "text-accent" : "text-ink-2"}`} aria-live={r.name === "Bitcoin" ? "polite" : undefined}>
                {r.label}
              </p>
            </div>
            <p className="mt-1 text-[13px] text-ink-2">{r.who}</p>
            <div aria-hidden="true" className="relative mt-3 h-3 bg-paper-3/60">
              {[1, 2, 3, 4].map((g) => (
                <span key={g} className="absolute inset-y-0 w-[0.5px] bg-rule" style={{ left: `${(g / SCALE) * 100}%` }} />
              ))}
              {r.rate === null ? (
                <span
                  className="chart-grow absolute inset-y-[3px] left-0 right-0 border-y-[0.5px] border-dashed border-ink-3"
                  style={{ ["--delay" as string]: `${300 + i * 140}ms` }}
                />
              ) : (
                <span
                  className={`chart-grow absolute inset-y-0 left-0 ${r.name === "Bitcoin" ? "bg-accent" : "bg-ink"}`}
                  style={{ width: `${Math.min(1, r.rate / SCALE) * 100}%`, ["--delay" as string]: `${300 + i * 140}ms` }}
                />
              )}
              {r.name === "Bitcoin" && offScale && (
                <span className="chart-strain absolute -right-3 top-1/2 -translate-y-1/2 font-sans text-[12px] leading-none text-accent">›</span>
              )}
            </div>
            {r.name === "Bitcoin" && (
              <p className="mt-2 text-[13px] text-ink-2">
                {offScale && <span className="font-sans tabular-nums text-accent">Off the scale. </span>}
                {versusGold(exact)}
              </p>
            )}
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="mt-2 flex justify-between font-sans tabular-nums text-[11px] text-ink-3">
        <span>0</span>
        <span>{SCALE}% a year</span>
      </div>
      <p className="sr-only">
        {`From ${pick.label}, bitcoin's supply grows about ${pctLabel(exact)} a year, against about ${GOLD}% for gold.`}
      </p>
    </div>
  );
}
