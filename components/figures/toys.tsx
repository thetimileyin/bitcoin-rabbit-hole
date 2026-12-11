"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                       */
/* ------------------------------------------------------------------ */
const sats = (n: number) => n.toLocaleString("en-US");
const btc = (s: number, dp = 8) => {
  const t = (s / 1e8).toFixed(dp).replace(/0+$/, "").replace(/\.$/, "");
  return t === "" ? "0" : t;
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(m.matches);
    const on = () => setReduced(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return reduced;
}

function Cell({ label, children, live }: { label: string; children: ReactNode; live?: boolean }) {
  return (
    <div className="min-w-0 bg-paper-2 px-4 py-3">
      <dt className="meta text-ink-3">{label}</dt>
      <dd className="mt-1 font-sans tabular-nums text-[17px] tabular-nums" aria-live={live ? "polite" : undefined}>
        {children}
      </dd>
    </div>
  );
}

const btnQuiet = "press border-[0.5px] border-rule px-4 py-2.5 text-[14px] bloom disabled:opacity-40";
const btnSolid = "press bg-ink px-4 py-2.5 text-[14px] font-medium text-paper bloom disabled:opacity-40";

/* ------------------------------------------------------------------ */
/* UTXOs: pick which coins to spend, see change and fee.               */
/* ------------------------------------------------------------------ */
const COINS = [
  { id: "a", sats: 50_000_000, note: "Bought in 2021" },
  { id: "b", sats: 30_000_000, note: "From a friend" },
  { id: "c", sats: 12_000_000, note: "Change from rent" },
  { id: "d", sats: 8_000_000, note: "Mining payout" },
  { id: "e", sats: 5_000_000, note: "Birthday gift" },
];
const PAY = 42_000_000;
const RATE = 10; // sat per virtual byte
const DUST = 546;
/** P2WPKH estimate: overhead + 68 vB per input + 31 vB per output. */
const vsize = (inputs: number, outputs: number) => Math.ceil(10.5 + 68 * inputs + 31 * outputs);

function settle(total: number, inputs: number) {
  if (inputs === 0) return null;
  const withChange = vsize(inputs, 2) * RATE;
  const change = total - PAY - withChange;
  if (change >= DUST) return { ok: true as const, outputs: 2, change, fee: withChange, vb: vsize(inputs, 2) };
  const noChange = vsize(inputs, 1) * RATE;
  if (total - PAY >= noChange) return { ok: true as const, outputs: 1, change: 0, fee: total - PAY, vb: vsize(inputs, 1) };
  return { ok: false as const, short: PAY + noChange - total };
}

export function UtxoPicker() {
  const [picked, setPicked] = useState<string[]>([]);
  const chosen = COINS.filter((c) => picked.includes(c.id));
  const total = chosen.reduce((s, c) => s + c.sats, 0);
  const result = settle(total, chosen.length);

  const cheapest = useMemo(() => {
    let best: { fee: number; ids: string[] } | null = null;
    for (let mask = 1; mask < 1 << COINS.length; mask++) {
      const set = COINS.filter((_, i) => mask & (1 << i));
      const r = settle(set.reduce((s, c) => s + c.sats, 0), set.length);
      if (r?.ok && (!best || r.fee < best.fee)) best = { fee: r.fee, ids: set.map((c) => c.id) };
    }
    return best!;
  }, []);

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="text-[15px]">
          Pay the shop <span className="font-sans tabular-nums font-semibold">{btc(PAY)} BTC</span>
        </p>
        <p className="meta text-ink-3">Fee rate {RATE} sat/vB</p>
      </div>

      <p id="utxo-hint" className="meta mt-5 text-ink-3">Your coins: tap to spend</p>
      <ul className="mt-2 grid grid-cols-2 gap-2 @xl:grid-cols-5" aria-describedby="utxo-hint">
        {COINS.map((c) => {
          const on = picked.includes(c.id);
          return (
            <li key={c.id} className="last:odd:col-span-2 @xl:last:odd:col-span-1">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(c.id)}
                className={`press flex h-full w-full flex-col items-start gap-1 border-[0.5px] px-3 py-3 text-left transition-colors ${
                  on ? "border-ink bg-ink text-paper" : "border-rule bg-paper hover:bg-paper-2"
                }`}
              >
                <span className="font-sans tabular-nums text-[17px] font-semibold tabular-nums">{btc(c.sats)}</span>
                <span className={`text-[12px] leading-snug ${on ? "text-paper/75" : "text-ink-3"}`}>{c.note}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 border-[0.5px] border-rule bg-paper p-4 @2xl:p-5" aria-live="polite">
        {!result && <p className="text-[15px] text-ink-2">Pick the coins you want to spend.</p>}
        {result && !result.ok && (
          <p className="text-[15px] text-ink-2">
            {total === PAY ? (
              <>
                <span className="font-medium text-ink">Exactly {btc(PAY)} BTC, but the miner's fee has to come from somewhere.</span> Add another coin.
              </>
            ) : (
              <>
                Short by{" "}
                <span className="font-sans tabular-nums text-ink">{result.short < 1_000_000 ? `${sats(result.short)} sats` : `${btc(result.short)} BTC`}</span>,
                counting the fee. Add another coin.
              </>
            )}
          </p>
        )}
        {result?.ok && (
          <div className="grid gap-4 @xl:grid-cols-[1fr_auto_1fr] @xl:items-start">
            <div>
              <p className="meta text-ink-3">In · {chosen.length} {chosen.length === 1 ? "coin" : "coins"}</p>
              <ul className="mt-2 space-y-1 font-sans tabular-nums text-[14px] tabular-nums">
                {chosen.map((c) => (
                  <li key={c.id}>{btc(c.sats)} BTC</li>
                ))}
              </ul>
            </div>
            <p className="meta hidden pt-6 text-ink-3 @xl:block" aria-hidden="true">→</p>
            <div>
              <p className="meta text-ink-3">Out</p>
              <ul className="mt-2 space-y-1 text-[14px]">
                <li className="flex justify-between gap-4">
                  <span>Shop</span>
                  <span className="font-sans tabular-nums">{btc(PAY)} BTC</span>
                </li>
                {result.outputs === 2 && (
                  <li className="flex justify-between gap-4">
                    <span>Change to you</span>
                    <span className="font-sans tabular-nums">{btc(result.change)} BTC</span>
                  </li>
                )}
                <li className="flex justify-between gap-4 border-t-[0.5px] border-rule pt-1 text-accent">
                  <span>Fee to the miner</span>
                  <span className="font-sans tabular-nums">{sats(result.fee)} sats</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {result?.ok && (
        <div className="mt-4 space-y-2 text-[14px] leading-relaxed text-ink-2">
          {result.fee <= cheapest.fee ? (
            <p>
              <span className="font-medium text-ink">That's the cheapest way to pay.</span> One input, {result.vb} virtual bytes.
            </p>
          ) : (
            <p>
              The cheapest choice is the single {btc(COINS.find((c) => c.id === cheapest.ids[0])!.sats)} BTC coin, for{" "}
              {sats(cheapest.fee)} sats. Yours costs <span className="font-medium text-ink">{sats(result.fee - cheapest.fee)} sats more</span>: each
              extra coin adds about 68 virtual bytes.
            </p>
          )}
          {chosen.length > 1 && (
            <p>Spending these coins together also tells anyone watching that they probably belong to one wallet.</p>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Supply cap: scrub through the whole issuance schedule.             */
/* ------------------------------------------------------------------ */
const HALVING = 210_000;
const LAST_ERA = 32; // eras 0–32 pay a subsidy; from era 33 it rounds down to zero
const END = (LAST_ERA + 1) * HALVING;
const subsidy = (era: number) => Math.floor(5_000_000_000 / 2 ** era);
function supplyAt(h: number) {
  let s = 0;
  for (let e = 0; e <= LAST_ERA; e++) {
    const start = e * HALVING;
    if (h <= start) break;
    s += Math.min(HALVING, h - start) * subsidy(e);
  }
  return s;
}
const MAX_SUPPLY = supplyAt(END);
const big = (s: number) => (s / 1e8).toLocaleString("en-US", { maximumFractionDigits: 2 });
/** Known halving dates; after the last one, ten-minute blocks. */
const ANCHORS: [number, number][] = [
  [0, Date.UTC(2009, 0, 3)],
  [210_000, Date.UTC(2012, 10, 28)],
  [420_000, Date.UTC(2016, 6, 9)],
  [630_000, Date.UTC(2020, 4, 11)],
  [840_000, Date.UTC(2024, 3, 20)],
];
function dateAt(h: number) {
  for (let i = ANCHORS.length - 1; i >= 0; i--) {
    const [ah, at] = ANCHORS[i];
    if (h >= ah) {
      const next = ANCHORS[i + 1];
      if (next) return at + ((h - ah) / (next[0] - ah)) * (next[1] - at);
      return at + (h - ah) * 600_000;
    }
  }
  return ANCHORS[0][1];
}
const heightNow = () => 840_000 + Math.floor((Date.now() - Date.UTC(2024, 3, 20, 0, 9)) / 600_000);

export function HalvingScrubber() {
  const id = useId();
  const [h, setH] = useState(840_000);
  const era = Math.min(Math.floor(h / HALVING), LAST_ERA + 1);
  const reward = era > LAST_ERA ? 0 : subsidy(era);
  const supply = supplyAt(h);
  const pct = (supply / MAX_SUPPLY) * 100;
  const year = new Date(dateAt(h)).getUTCFullYear();
  const nextHalving = Math.min((era + 1) * HALVING, END);

  const W = 600, HH = 170, P = 8;
  const curve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = (i / 160) * END;
      pts.push(`${(P + (x / END) * (W - 2 * P)).toFixed(1)},${(HH - P - (supplyAt(x) / MAX_SUPPLY) * (HH - 2 * P)).toFixed(1)}`);
    }
    return `M${pts.join(" L")}`;
  }, []);
  const mx = P + (h / END) * (W - 2 * P);
  const my = HH - P - (supply / MAX_SUPPLY) * (HH - 2 * P);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${HH}`} className="h-auto w-full" role="img" aria-label={`Total supply by block ${sats(h)}: ${pct.toFixed(2)}% of all bitcoin.`}>
        {Array.from({ length: 8 }, (_, i) => {
          const x = P + (((i + 1) * HALVING) / END) * (W - 2 * P);
          return <line key={i} x1={x} x2={x} y1={P} y2={HH - P} stroke="var(--rule)" strokeDasharray="2 4" />;
        })}
        <line x1={P} x2={W - P} y1={P} y2={P} stroke="var(--rule)" />
        <text x={W - P} y={P + 14} textAnchor="end" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">21M</text>
        <path d={curve} fill="none" stroke="var(--ink)" strokeWidth="2" />
        <line x1={mx} x2={mx} y1={my} y2={HH - P} stroke="var(--accent)" strokeWidth="1.5" />
        <circle cx={mx} cy={my} r="6" fill="var(--accent)" />
      </svg>

      <label htmlFor={`${id}-h`} className="sr-only">Block height</label>
      <input
        id={`${id}-h`}
        type="range"
        min={0}
        max={END}
        step={1_000}
        value={h}
        onChange={(e) => setH(Number(e.target.value))}
        aria-valuetext={`Block ${sats(h)}, around ${year}`}
        className="mt-3 w-full accent-[var(--accent)]"
      />

      <div className="mt-3 grid grid-cols-2 gap-2 @xl:flex @xl:flex-wrap">
        <button type="button" className={btnQuiet} onClick={() => setH(0)}>2009</button>
        <button
          type="button"
          className={btnQuiet}
          onClick={async () => {
            setH(Math.min(heightNow(), END));
            try {
              const res = await fetch("/api/pulse");
              const tip = res.ok ? (await res.json()).blocks?.[0]?.height : null;
              if (typeof tip === "number") setH(tip);
            } catch {
              /* keep the estimate */
            }
          }}
        >
          Now
        </button>
        <button type="button" className={btnQuiet} disabled={h >= END} onClick={() => setH(nextHalving)}>Next halving</button>
        <button type="button" className={btnQuiet} onClick={() => setH(END)}>The last coin</button>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-[0.5px] bg-rule @xl:grid-cols-4">
        <Cell label="Block">{sats(h)}</Cell>
        <Cell label="Around">{year}</Cell>
        <Cell label="Reward" live>{reward ? `${btc(reward)} BTC` : "fees only"}</Cell>
        <Cell label="Mined so far" live>{pct < 99.99 ? pct.toFixed(2) : pct.toFixed(4)}%</Cell>
      </dl>
      <p className="mt-4 text-[13px] leading-relaxed text-ink-3">
        {era > LAST_ERA
          ? "Every coin has been issued: about 20,999,999.98 BTC. From here, miners earn only transaction fees."
          : `${big(supply)} BTC exist by this block. ${big(MAX_SUPPLY - supply)} BTC are still to come, over ${sats(END - h)} more blocks.`}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Difficulty: change the hash rate, run a period, watch it retarget. */
/* ------------------------------------------------------------------ */
interface Epoch { days: number; factor: number; capped: boolean }

export function RetargetSim() {
  const reduced = useReducedMotion();
  const [hash, setHash] = useState(100);
  const [diff, setDiff] = useState(100);
  const [history, setHistory] = useState<Epoch[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const blockMin = (10 * diff) / hash;
  const days = (2016 * blockMin) / 1440;
  const running = progress !== null;
  const last = history[history.length - 1];

  function finish() {
    const raw = 14 / days;
    const factor = Math.max(0.25, Math.min(4, raw));
    setHistory((h) => [...h.slice(-7), { days, factor, capped: factor !== raw }]);
    setDiff((d) => d * factor);
    setProgress(null);
  }

  function run() {
    if (running) return;
    if (reduced) return finish();
    const start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / 1600);
      setProgress(p);
      if (p < 1) raf.current = requestAnimationFrame(step);
      else finish();
    };
    raf.current = requestAnimationFrame(step);
  }

  const maxDays = Math.max(28, ...history.map((e) => e.days), days);
  const bars = [...history.map((e) => ({ days: e.days, done: true })), { days, done: false }];

  return (
    <div>
      {/* Two hash-rate buttons side by side, then the action: one tidy block on a phone, one row on wider screens. */}
      <div className="grid grid-cols-2 gap-2 @xl:flex @xl:flex-wrap">
        <button type="button" className={btnQuiet} disabled={running || hash >= 1600} onClick={() => setHash((x) => x * 2)}>
          Double the miners
        </button>
        <button type="button" className={btnQuiet} disabled={running || hash <= 12.5} onClick={() => setHash((x) => x / 2)}>
          Halve the miners
        </button>
        <button type="button" className={`${btnSolid} col-span-2`} disabled={running} onClick={run}>
          Run the next 2,016 blocks
        </button>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-[0.5px] bg-rule @xl:grid-cols-4">
        <Cell label="Hash rate">{Math.round(hash)}%</Cell>
        <Cell label="Difficulty">{(diff / 100).toFixed(2)}×</Cell>
        <Cell label="A block every" live>{blockMin.toFixed(1)} min</Cell>
        <Cell label="Period takes" live>{days.toFixed(1)} days</Cell>
      </dl>

      {/* Periods so far: bar height is how long each took. The line is the two-week target. */}
      <div className="mt-6" aria-hidden="true">
        <div className="relative flex h-36 items-end gap-2 border-b-[0.5px] border-rule">
          <div className="absolute inset-x-0 border-t border-dashed border-accent" style={{ bottom: `${(14 / maxDays) * 100}%` }}>
            <span className="meta absolute right-0 -translate-y-full pb-1 text-accent">14 days</span>
          </div>
          {bars.map((b, i) => (
            <div key={i} className="relative flex h-full max-w-14 flex-1 items-end">
              <div
                className={`w-full transition-[height] duration-300 ${b.done ? "bg-ink" : "border-[0.5px] border-dashed border-ink-3"}`}
                style={{ height: `${Math.max(2, (b.days / maxDays) * 100 * (b.done ? 1 : running ? progress! : 1))}%` }}
              />
            </div>
          ))}
        </div>
        <p className="meta mt-2 text-ink-3">Each bar is one 2,016-block period. Dashed: the next one.</p>
      </div>

      <p className="mt-4 min-h-[3em] text-[14px] leading-relaxed text-ink-2" aria-live="polite">
        {running && `Block ${sats(Math.round(progress! * 2016))} of 2,016 · day ${(progress! * days).toFixed(1)}`}
        {!running && last &&
          `That period took ${last.days.toFixed(1)} days. Every node recalculated: difficulty ${last.factor >= 1 ? "rose" : "fell"} ×${last.factor.toFixed(2)}${
            last.capped ? " (the most one adjustment allows)" : ""
          }, so blocks now come every ${blockMin.toFixed(1)} minutes.`}
        {!running && !last && "Change the miners, then run a period."}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Lightning: route a payment through channels with limited balances.  */
/* ------------------------------------------------------------------ */
type LnNode = "you" | "bob" | "carol" | "erin" | "dave";
const LN_POS: Record<LnNode, [number, number]> = { you: [60, 115], bob: [215, 40], carol: [385, 40], erin: [300, 190], dave: [540, 115] };
const LN_NAME: Record<LnNode, string> = { you: "You", bob: "Bob", carol: "Carol", erin: "Erin", dave: "Dave" };
interface Chan { a: LnNode; b: LnNode; balA: number; balB: number }
const CHANNELS: Chan[] = [
  { a: "you", b: "bob", balA: 400_000, balB: 100_000 },
  { a: "bob", b: "carol", balA: 250_000, balB: 250_000 },
  { a: "carol", b: "dave", balA: 300_000, balB: 100_000 },
  { a: "you", b: "erin", balA: 200_000, balB: 100_000 },
  { a: "erin", b: "dave", balA: 120_000, balB: 180_000 },
];
const lnFee = (amt: number) => 1 + Math.floor(amt * 0.001);

function paths(from: LnNode, to: LnNode, chans: Chan[]): LnNode[][] {
  const out: LnNode[][] = [];
  const walk = (at: LnNode, path: LnNode[]) => {
    if (at === to) return void out.push(path);
    for (const c of chans) {
      const next = c.a === at ? c.b : c.b === at ? c.a : null;
      if (next && !path.includes(next)) walk(next, [...path, next]);
    }
  };
  walk(from, [from]);
  return out;
}
const chanIndex = (chans: Chan[], x: LnNode, y: LnNode) => chans.findIndex((c) => (c.a === x && c.b === y) || (c.a === y && c.b === x));
const sendable = (c: Chan, from: LnNode) => (c.a === from ? c.balA : c.balB);

/** Amount carried on each hop: the last hop carries the payment, earlier hops add each router's fee. */
function hopAmounts(path: LnNode[], amount: number) {
  const amts = new Array(path.length - 1).fill(0);
  amts[amts.length - 1] = amount;
  for (let i = amts.length - 2; i >= 0; i--) amts[i] = amts[i + 1] + lnFee(amts[i + 1]);
  return amts;
}

export function LnRouter() {
  const id = useId();
  const reduced = useReducedMotion();
  const [chans, setChans] = useState(CHANNELS);
  const [amount, setAmount] = useState(100_000);
  const [route, setRoute] = useState<{ path: LnNode[]; step: number } | null>(null);
  const [message, setMessage] = useState<ReactNode>("Choose an amount, then pay Dave.");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const busy = route !== null && route.step < route.path.length - 1;

  function pay() {
    const options = paths("you", "dave", chans)
      .map((p) => {
        const amts = hopAmounts(p, amount);
        const blocked = p.slice(0, -1).findIndex((n, i) => sendable(chans[chanIndex(chans, n, p[i + 1])], n) < amts[i]);
        return { p, amts, blocked, fees: amts[0] - amount };
      })
      .sort((x, y) => x.fees - y.fees || x.p.length - y.p.length);
    const ok = options.find((o) => o.blocked === -1);
    if (!ok) {
      const names = options.map((o) => `${LN_NAME[o.p[o.blocked]]} → ${LN_NAME[o.p[o.blocked + 1]]}`);
      setRoute(null);
      setMessage(
        <>
          <span className="font-medium text-ink">No route can carry {sats(amount)} sats.</span> Not enough on the sending side of{" "}
          {names.join(" or ")}. Nothing moved: a failed payment costs nothing.
        </>,
      );
      return;
    }
    const settleNow = () => {
      setChans((cs) =>
        cs.map((c, ci) => {
          const hop = ok.p.slice(0, -1).findIndex((n, i) => chanIndex(cs, n, ok.p[i + 1]) === ci);
          if (hop === -1) return c;
          const from = ok.p[hop];
          const amt = ok.amts[hop];
          return c.a === from ? { ...c, balA: c.balA - amt, balB: c.balB + amt } : { ...c, balB: c.balB - amt, balA: c.balA + amt };
        }),
      );
      const via = ok.p.slice(1, -1).map((n) => LN_NAME[n]).join(" and ");
      setMessage(
        <>
          <span className="font-medium text-ink">Paid {sats(amount)} sats</span> through {via}. Routing fees: {sats(ok.fees)} sats. Dave revealed the
          secret, and every hop settled at once.
        </>,
      );
    };
    if (reduced) {
      setRoute({ path: ok.p, step: ok.p.length - 1 });
      return settleNow();
    }
    setMessage("Locking each hop to the same secret…");
    let step = 0;
    setRoute({ path: ok.p, step });
    const tick = () => {
      step += 1;
      setRoute({ path: ok.p, step });
      if (step < ok.p.length - 1) timer.current = setTimeout(tick, 420);
      else settleNow();
    };
    timer.current = setTimeout(tick, 420);
  }

  const onRoute = (x: LnNode, y: LnNode) => {
    if (!route) return -1;
    for (let i = 0; i < Math.min(route.step, route.path.length - 1); i++) {
      const [p, q] = [route.path[i], route.path[i + 1]];
      if ((p === x && q === y) || (p === y && q === x)) return i;
    }
    return -1;
  };

  return (
    <div>
      <svg viewBox="0 0 600 230" className="h-auto w-full" role="img" aria-label="Five Lightning nodes: you, Bob, Carol, Erin and Dave, joined by channels.">
        {chans.map((c) => {
          const [x1, y1] = LN_POS[c.a];
          const [x2, y2] = LN_POS[c.b];
          const hot = onRoute(c.a, c.b) !== -1;
          return (
            <line
              key={`${c.a}-${c.b}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={hot ? "var(--accent)" : "var(--ink)"}
              strokeOpacity={hot ? 1 : 0.3}
              strokeWidth={hot ? 3 : 1.5}
              style={{ transition: "stroke 200ms, stroke-width 200ms" }}
            />
          );
        })}
        {(Object.keys(LN_POS) as LnNode[]).map((n) => {
          const [x, y] = LN_POS[n];
          const reached = route ? route.path.indexOf(n) !== -1 && route.path.indexOf(n) <= route.step : false;
          const end = n === "you" || n === "dave";
          return (
            <g key={n}>
              <circle cx={x} cy={y} r={end ? 14 : 11} fill={reached ? "var(--accent)" : end ? "var(--ink)" : "var(--paper)"} stroke={reached ? "var(--accent)" : "var(--ink)"} strokeWidth="1.5" />
              <text x={x} y={y + (y > 150 ? 32 : -22)} textAnchor="middle" fontSize="15" fontWeight={end ? 600 : 400} fill="var(--ink)">
                {LN_NAME[n]}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-4 flex flex-col gap-3 @xl:flex-row @xl:items-end @xl:gap-4">
        <div className="min-w-0 flex-1">
          <label htmlFor={`${id}-amt`} className="meta text-ink-3">
            Amount: <span className="font-sans tabular-nums text-ink">{sats(amount)} sats</span>
          </label>
          <input
            id={`${id}-amt`}
            type="range"
            min={10_000}
            max={300_000}
            step={10_000}
            value={amount}
            disabled={busy}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--accent)]"
          />
        </div>
        <div className="flex gap-2">
          <button type="button" className={btnSolid} disabled={busy} onClick={pay}>
            Pay Dave
          </button>
          <button
            type="button"
            className={btnQuiet}
            disabled={busy}
            onClick={() => {
              setChans(CHANNELS);
              setRoute(null);
              setMessage("Channels reset.");
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <p className="mt-4 min-h-[3em] text-[14px] leading-relaxed text-ink-2" aria-live="polite">{message}</p>

      <ul className="mt-2 grid gap-3 @xl:grid-cols-2" aria-label="Channel balances">
        {chans.map((c) => {
          const cap = c.balA + c.balB;
          return (
            <li key={`${c.a}-${c.b}`} className="text-[13px]">
              <div className="flex justify-between gap-3">
                <span>
                  {LN_NAME[c.a]} <span className="font-sans tabular-nums text-ink-2">{sats(c.balA)}</span>
                </span>
                <span>
                  <span className="font-sans tabular-nums text-ink-2">{sats(c.balB)}</span> {LN_NAME[c.b]}
                </span>
              </div>
              <div className="mt-1 flex h-2 border-[0.5px] border-rule" aria-hidden="true">
                <div className="bg-ink transition-[width] duration-500 ease-[var(--ease-out)]" style={{ width: `${(c.balA / cap) * 100}%` }} />
                <div className="flex-1 bg-accent/70" />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[13px] text-ink-3">Each bar is one channel: what each side can send. Payments move balance across a channel; its total never changes.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Genesis block: decode the hidden headline, byte by byte.           */
/* ------------------------------------------------------------------ */
const GENESIS_MESSAGE = "The Times 03/Jan/2009 Chancellor on brink of second bailout for banks";
const PREFIX = ["04", "ff", "ff", "00", "1d", "01", "04", "45"];
const CELLS = [
  ...PREFIX.map((b) => ({ b, c: null as string | null })),
  ...Array.from(new TextEncoder().encode(GENESIS_MESSAGE), (b, i) => ({ b: b.toString(16).padStart(2, "0"), c: GENESIS_MESSAGE[i] })),
];
const MSG_START = PREFIX.length;

export function GenesisDecoder() {
  const reduced = useReducedMotion();
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const [active, setActive] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const done = revealed.size === GENESIS_MESSAGE.length;

  const look = (i: number) => {
    setActive(i);
    if (CELLS[i].c !== null) setRevealed((r) => (r.has(i) ? r : new Set(r).add(i)));
  };
  function decodeAll() {
    clearInterval(timer.current);
    if (reduced) return setRevealed(new Set(CELLS.map((_, i) => i).filter((i) => i >= MSG_START)));
    let i = MSG_START;
    timer.current = setInterval(() => {
      const k = i; // capture now: the state updater may run after i moves on
      setRevealed((r) => new Set(r).add(k));
      setActive(k);
      i += 1;
      if (i >= CELLS.length) {
        clearInterval(timer.current);
        setActive(null);
      }
    }, 28);
  }
  function onKey(e: React.KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 16, ArrowUp: -16 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(CELLS.length - 1, (active ?? MSG_START - 1) + step));
    look(next);
  }

  const rows: number[][] = [];
  for (let i = 0; i < CELLS.length; i += 16) rows.push(CELLS.slice(i, i + 16).map((_, j) => i + j));
  const a = active !== null ? CELLS[active] : null;

  return (
    <div className="grid gap-8 @4xl:grid-cols-[auto_1fr] @4xl:items-start">
      <div>
        <div
          tabIndex={0}
          onKeyDown={onKey}
          onPointerLeave={() => setActive(null)}
          aria-label="Hexadecimal bytes of the genesis block's coinbase. Use the arrow keys to decode one byte at a time."
          className="overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff8a5c]"
        >
          <table className="font-sans tabular-nums text-[11px] leading-7 @xl:text-[13px]">
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  <td className="pr-4 text-[#ececec]/65">{(r * 16).toString(16).padStart(4, "0")}</td>
                  {row.map((i) => {
                    const cell = CELLS[i];
                    const on = active === i;
                    const seen = revealed.has(i);
                    return (
                      <td
                        key={i}
                        onPointerEnter={() => look(i)}
                        onPointerDown={() => look(i)}
                        className={`cursor-default px-[0.3ch] transition-colors ${
                          on ? "bg-[#ff8a5c] text-[#141414]" : seen ? "text-[#ff8a5c]" : cell.c === null ? "text-[#ececec]/50" : "text-[#ececec]"
                        }`}
                      >
                        {cell.b}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="meta mt-3 min-h-5 text-[#ececec]/70" aria-live="polite">
          {a
            ? a.c === null
              ? `0x${a.b} · part of the block's technical header`
              : `0x${a.b} → “${a.c === " " ? "space" : a.c}”`
            : "Point at a byte to decode it"}
        </p>
      </div>
      <div>
        <p className="meta text-[#ececec]/65">
          Decoded · {revealed.size} of {GENESIS_MESSAGE.length}
        </p>
        <p className="mt-3 max-w-[24ch] break-words font-sans text-2xl italic leading-snug text-[#ececec] @xl:text-3xl" aria-hidden={!done}>
          {Array.from(GENESIS_MESSAGE, (ch, k) => (
            <span key={k} className={revealed.has(k + MSG_START) ? "" : "text-[#ececec]/20"}>
              {revealed.has(k + MSG_START) ? ch : ch === " " ? " " : "·"}
            </span>
          ))}
        </p>
        {done ? (
          <p className="meta mt-4 text-[#ececec]/65">Block 0 · 2009-01-03 18:15:05 UTC</p>
        ) : (
          <button
            type="button"
            onClick={decodeAll}
            className="press mt-5 border-[0.5px] border-[#ececec]/40 px-4 py-2.5 text-[14px] text-[#ececec] hover:border-[#ff8a5c] hover:text-[#ff8a5c]"
          >
            Decode it all
          </button>
        )}
        {done && <p className="sr-only">{GENESIS_MESSAGE}</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Follow a payment: send, wait in the mempool, confirm, compare.      */
/* ------------------------------------------------------------------ */
type PoolTx = { id: number; rate: number; mine?: boolean };
type Stage = "send" | "pool" | "confirming" | "done";
interface Journey {
  stage: Stage;
  pool: PoolTx[];
  height: number;
  /** Simulated minutes since you sent it. */
  minutes: number;
  /** Blocks that left you behind. */
  passed: number;
  rate: number;
  bumped: boolean;
  /** Height when you bumped, to tell the story right after it. */
  bumpedAt?: number;
  firstConf?: number;
  confs: number;
  last?: { height: number; count: number; floor: number; took: number; mine: boolean };
  nextId: number;
}

const TX_VB = 141; // a typical one-input, two-output SegWit payment
const BLOCK_TXS = 30; // one block's worth, in this model
const SHOWN = 60;
const LEVELS = [
  { label: "Low", rate: 2, note: "Cheapest; may wait hours" },
  { label: "Normal", rate: 8, note: "Usually within a few blocks" },
  { label: "Fast", rate: 25, note: "Aims for the next block" },
];
const AMOUNTS = [10_000, 100_000, 1_000_000];
const BUMP = 25;

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
/** Fee rates people pay on a moderately busy day: most cluster around 6 sat/vB, a few pay far more. */
const sampleRate = () => Math.max(1, Math.min(90, Math.round(Math.exp(Math.log(6) + 0.75 * gauss()))));
const byRate = (a: PoolTx, b: PoolTx) => b.rate - a.rate || a.id - b.id;
/** Minutes until the next block: random, ten on average, as in the real network. */
const blockGap = () => Math.min(40, Math.max(1, Math.round(-Math.log(1 - Math.random()) * 10)));

function freshPool(): PoolTx[] {
  return Array.from({ length: 90 }, (_, i) => ({ id: i, rate: sampleRate() })).sort(byRate);
}

export function PaymentJourney() {
  const reduced = useReducedMotion();
  const [amount, setAmount] = useState(AMOUNTS[1]);
  const [level, setLevel] = useState(1);
  const [j, setJ] = useState<Journey>(() => ({ stage: "send", pool: [], height: 0, minutes: 0, passed: 0, rate: 0, bumped: false, confs: 0, nextId: 0 }));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const mineIdx = j.pool.findIndex((t) => t.mine);
  const fee = j.rate * TX_VB;

  function send() {
    const pool = freshPool();
    const rate = LEVELS[level].rate;
    pool.push({ id: pool.length, rate, mine: true });
    // Ties go to whoever was first, so you queue behind anyone already paying the same.
    pool.sort(byRate);
    setJ({ stage: "pool", pool, height: heightNow(), minutes: 0, passed: 0, rate, bumped: false, confs: 0, nextId: pool.length, last: undefined });
  }

  function mineBlock() {
    const took = blockGap();
    const arrivals = Array.from({ length: 22 + Math.floor(Math.random() * 16) }, () => sampleRate());
    setJ((s) => {
      if (s.stage !== "pool" && s.stage !== "confirming") return s;
      const height = s.height + 1;
      const minutes = s.minutes + took;
      const block = s.pool.slice(0, BLOCK_TXS);
      const included = block.some((t) => t.mine);
      // New payments arrive while miners work on the next block.
      const rest = s.pool.slice(BLOCK_TXS);
      const fresh = arrivals.map((rate, i) => ({ id: s.nextId + i, rate }));
      const pool = [...rest, ...fresh].sort(byRate);
      const last = { height, count: block.length, floor: block[block.length - 1]?.rate ?? 1, took, mine: included };
      if (s.stage === "pool") {
        if (included) return { ...s, stage: "confirming", pool, height, minutes, last, confs: 1, firstConf: minutes, nextId: s.nextId + fresh.length };
        return { ...s, pool, height, minutes, last, passed: s.passed + 1, nextId: s.nextId + fresh.length };
      }
      const confs = s.confs + 1;
      return { ...s, stage: confs >= 6 ? "done" : "confirming", pool, height, minutes, last, confs, nextId: s.nextId + fresh.length };
    });
  }

  function bump() {
    setJ((s) => ({ ...s, rate: BUMP, bumped: true, bumpedAt: s.height, pool: s.pool.map((t) => (t.mine ? { ...t, rate: BUMP } : t)).sort(byRate) }));
  }

  // Blocks arrive on their own, roughly every few seconds here (ten minutes in real life).
  // With reduced motion nothing moves by itself: you step block by block.
  useEffect(() => {
    if (reduced || (j.stage !== "pool" && j.stage !== "confirming")) return;
    const wait = j.stage === "pool" ? 2600 + Math.random() * 1800 : 1300 + Math.random() * 900;
    timer.current = setTimeout(mineBlock, wait);
    return () => clearTimeout(timer.current);
    // A new block (height) or a bump (rate) restarts the wait.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [j.stage, j.height, j.rate, reduced]);

  const steps = ["Send", "Mempool", "Confirm", "Compare"];
  const stepNow = j.stage === "send" ? 0 : j.stage === "pool" ? 1 : j.stage === "confirming" ? 2 : 3;
  const hours = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`);

  return (
    <div>
      <ol className="meta grid grid-cols-4 gap-1.5 text-ink-3" aria-label="Where your payment is">
        {steps.map((s, i) => (
          <li key={s} aria-current={i === stepNow ? "step" : undefined} className={i === stepNow ? "text-ink" : i < stepNow ? "text-ink-2" : ""}>
            <span aria-hidden="true" className={`block h-[2px] transition-colors ${i === stepNow ? "bg-accent" : i < stepNow ? "bg-ink-2" : "bg-rule"}`} />
            <span className="mt-1.5 block truncate">{s}</span>
          </li>
        ))}
      </ol>

      {j.stage === "send" && (
        <div className="mt-6">
          <fieldset>
            <legend className="meta text-ink-3">Amount</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {AMOUNTS.map((a) => (
                <button key={a} type="button" aria-pressed={amount === a} onClick={() => setAmount(a)} className={`${btnQuiet} ${amount === a ? "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_var(--ink)]" : "text-ink-2"}`}>
                  <span className="font-sans tabular-nums">{sats(a)}</span> <span className="text-ink-3">sats</span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-5">
            <legend className="meta text-ink-3">Fee</legend>
            <div className="mt-2 grid gap-2 @xl:grid-cols-3">
              {LEVELS.map((l, i) => (
                <button key={l.label} type="button" aria-pressed={level === i} onClick={() => setLevel(i)} className={`${btnQuiet} text-left ${level === i ? "bg-paper-2 shadow-[inset_0_0_0_1px_var(--ink)]" : ""}`}>
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-medium text-ink">{l.label}</span>
                    <span className="meta text-ink-3">{l.rate} sat/vB</span>
                  </span>
                  <span className="mt-0.5 block text-[13px] text-ink-2">{l.note}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <dl className="mt-5 grid grid-cols-2 gap-[0.5px] bg-rule @xl:grid-cols-3">
            <Cell label="You send">{sats(amount)} sats</Cell>
            <Cell label="Size">{TX_VB} vB</Cell>
            <Cell label="Fee">{sats(LEVELS[level].rate * TX_VB)} sats</Cell>
          </dl>
          <p className="mt-3 text-[14px] leading-relaxed text-ink-2">
            The fee depends on the payment’s size in bytes, not on how much it moves: {sats(LEVELS[level].rate * TX_VB)} sats whether you send {sats(AMOUNTS[0])} or {sats(AMOUNTS[2])}.
          </p>
          <button type="button" onClick={send} className={`${btnSolid} mt-5 w-full @xl:w-auto`}>
            Sign and broadcast
          </button>
        </div>
      )}

      {j.stage === "pool" && (
        <div className="mt-6">
          <MempoolGrid pool={j.pool} mineIdx={mineIdx} />
          <p className="mt-4 min-h-[4.5em] text-[14px] leading-relaxed text-ink-2" aria-live="polite">
            {j.bumpedAt === j.height
              ? `Bumped to ${BUMP} sat/vB. That outbids almost everyone waiting, so the next block should take it. `
              : j.last
              ? `Block ${sats(j.last.height)} arrived after ${j.last.took} min and took the ${j.last.count} best-paying transactions, down to ${j.last.floor} sat/vB. Yours pays ${j.rate}, so it waits. `
              : "Nodes have checked your signature and passed it on. It now waits with everyone else’s, best payers first. "}
            You are #{mineIdx + 1} in line{j.passed > 0 && `, passed over ${j.passed} ${j.passed === 1 ? "time" : "times"}`}.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {j.passed >= 2 && !j.bumped && j.rate < BUMP && (
              <button type="button" onClick={bump} className={btnSolid}>
                Bump the fee to {BUMP} sat/vB
              </button>
            )}
            <button type="button" onClick={() => { clearTimeout(timer.current); mineBlock(); }} className={btnQuiet}>
              {reduced ? "Next block" : "Skip to the next block"}
            </button>
          </div>
          {j.passed >= 2 && !j.bumped && j.rate < BUMP && (
            <p className="mt-3 text-[13px] leading-relaxed text-ink-3">
              Replace-by-fee: your wallet signs a new version of the same payment with a higher fee, and nodes swap it in. It costs {sats((BUMP - j.rate) * TX_VB)} sats more.
            </p>
          )}
        </div>
      )}

      {(j.stage === "confirming" || j.stage === "done") && (
        <div className="mt-6">
          <div className="flex items-center gap-2" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className={`h-8 flex-1 border-[0.5px] transition-colors duration-300 ${i < j.confs ? (i === 0 ? "border-accent bg-accent" : "border-ink bg-ink") : "border-dashed border-ink-3"}`} />
            ))}
          </div>
          <p className="meta mt-2 flex justify-between text-ink-3" aria-hidden="true">
            <span>Your block</span>
            <span>6 deep</span>
          </p>
          <p className="mt-4 text-[14px] leading-relaxed text-ink-2" aria-live="polite">
            {j.confs === 1 && j.stage === "confirming"
              ? `Mined in block ${sats(j.height)}, ${hours(j.firstConf!)} after you sent it. That is one confirmation: each block built on top adds another and makes it harder to undo.`
              : j.stage === "confirming"
                ? `${j.confs} confirmations. Rewriting it now would mean redoing ${j.confs} blocks of work faster than the rest of the network.`
                : "Six confirmations: the usual bar for large amounts. Reversing it would take an attacker with most of the world’s mining power."}
          </p>
          {j.stage === "confirming" && reduced && (
            <button type="button" onClick={mineBlock} className={`${btnQuiet} mt-3`}>
              Next block
            </button>
          )}
        </div>
      )}

      {j.stage === "done" && (
        <div className="mt-6">
          <dl className="grid grid-cols-2 gap-[0.5px] bg-rule @xl:grid-cols-4">
            <Cell label="1 confirmation">{hours(j.firstConf!)}</Cell>
            <Cell label="6 confirmations">{hours(j.minutes)}</Cell>
            <Cell label="Fee paid">{sats(fee)} sats</Cell>
            <Cell label="Passed over">{j.passed} {j.passed === 1 ? "block" : "blocks"}</Cell>
          </dl>
          <h4 className="meta mt-8 text-ink-3">The same {sats(amount)} sats, three ways</h4>
          <ul className="mt-3 border-t-[0.5px] border-rule text-[14px] leading-relaxed">
            <li className="grid gap-1 border-b-[0.5px] border-rule py-3 @xl:grid-cols-[9rem_1fr] @xl:gap-6">
              <span className="font-medium text-ink">On-chain</span>
              <span className="text-ink-2">
                What you just did: {hours(j.firstConf!)} to the first confirmation, a fee of {sats(fee)} sats that doesn’t grow with the amount, and nobody can block it.
              </span>
            </li>
            <li className="grid gap-1 border-b-[0.5px] border-rule py-3 @xl:grid-cols-[9rem_1fr] @xl:gap-6">
              <span className="font-medium text-ink">Lightning</span>
              <span className="text-ink-2">
                Usually settles in under a second, for a fee that is often a few sats, through channels that were opened on-chain earlier. It needs a route with enough balance along the way.
              </span>
            </li>
            <li className="grid gap-1 py-3 @xl:grid-cols-[9rem_1fr] @xl:gap-6">
              <span className="font-medium text-ink">Bank transfer</span>
              <span className="text-ink-2">
                At home it is often instant now, through schemes such as Faster Payments in the UK or SEPA Instant in Europe. Abroad it commonly takes one to five working days, passing through several banks that can each take a fee, and the bank can hold or refuse it.
              </span>
            </li>
          </ul>
          <button type="button" onClick={() => setJ((s) => ({ ...s, stage: "send" }))} className={`${btnQuiet} mt-5`}>
            Send another
          </button>
        </div>
      )}
    </div>
  );
}

/** The queue as miners see it: best payers first, ten to a row, three rows to a block. */
function MempoolGrid({ pool, mineIdx }: { pool: PoolTx[]; mineIdx: number }) {
  const shown = pool.slice(0, SHOWN);
  const beyond = mineIdx >= SHOWN;
  const rows = [shown.slice(0, BLOCK_TXS), shown.slice(BLOCK_TXS)];
  const cell = (t: PoolTx) =>
    t.mine ? (
      <span key={t.id} className="grid h-6 place-items-center bg-accent font-sans tabular-nums text-[10px] font-medium text-on-accent">
        You
      </span>
    ) : (
      <span key={t.id} className="h-6 bg-ink" style={{ opacity: Math.min(0.85, 0.1 + t.rate / 40) }} />
    );
  return (
    <div role="img" aria-label={`Mempool: ${pool.length} transactions waiting. Yours is number ${mineIdx + 1}; the next block takes about ${BLOCK_TXS}.`}>
      {rows.map((r, i) => (
        <div key={i} className={i ? "mt-3" : ""}>
          <p className="meta mb-1.5 flex justify-between text-ink-3">
            <span>{i ? "The block after" : "Next block"}</span>
            {r.length > 0 && <span>{r[r.length - 1].rate === r[0].rate ? r[0].rate : `${r[r.length - 1].rate}–${r[0].rate}`} sat/vB</span>}
          </p>
          <div className="grid grid-cols-10 gap-[3px]">{r.map(cell)}</div>
        </div>
      ))}
      {beyond && (
        <div className="mt-3 flex items-center gap-3">
          <span className="meta flex-1 text-ink-3">{sats(mineIdx - SHOWN)} more ahead of you, then</span>
          <span className="w-[calc((100%-27px)/10)] min-w-10">{cell(pool[mineIdx])}</span>
        </div>
      )}
      <p className="meta mt-2 text-ink-3">Bolder squares pay more per byte. {sats(pool.length)} waiting.</p>
    </div>
  );
}
