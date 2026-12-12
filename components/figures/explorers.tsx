"use client";

/**
 * Figures you poke at: a sats converter, a pool that finds blocks, and a hash rate
 * ladder. Each starts on a sensible default, so it reads correctly untouched.
 */

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Tag } from "./Frame";
import { chip, useTween } from "./kit";

const delay = (ms: number) => ({ ["--delay" as string]: `${ms}ms` }) as CSSProperties;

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

/* ============================== Sats converter ============================== */

const SATS_PER_BTC = 100_000_000n;
const MAX_SATS = 21_000_000n * SATS_PER_BTC;

type Unit = "btc" | "sats";
type Parsed = { ok: true; sats: bigint } | { ok: false; why: string };

/** Exact parsing in whole satoshis, so 0.1 + 0.2 never becomes 30,000,000.000000004. */
function parse(text: string, unit: Unit): Parsed {
  const t = text.replace(/[,\s_]/g, "");
  if (t === "" || t === ".") return { ok: false, why: "Type an amount." };
  if (unit === "sats") {
    if (/^\d+\.\d*[1-9]/.test(t)) return { ok: false, why: "Satoshis are whole numbers: there is nothing smaller on the blockchain." };
    if (!/^\d+(\.0*)?$/.test(t)) return { ok: false, why: "Numbers only." };
    const sats = BigInt(t.split(".")[0]);
    return sats > MAX_SATS ? { ok: false, why: "That is more than will ever exist." } : { ok: true, sats };
  }
  if (!/^\d*(\.\d*)?$/.test(t)) return { ok: false, why: "Numbers only." };
  const [int = "", frac = ""] = t.split(".");
  if (/[1-9]/.test(frac.slice(8))) return { ok: false, why: "Smaller than one satoshi, the smallest amount the blockchain can record." };
  const sats = BigInt(int || "0") * SATS_PER_BTC + BigInt((frac.slice(0, 8) + "00000000").slice(0, 8));
  return sats > MAX_SATS ? { ok: false, why: "That is more than will ever exist." } : { ok: true, sats };
}

const fmtSats = (s: bigint) => s.toLocaleString("en-US");
function fmtBtc(s: bigint) {
  const int = s / SATS_PER_BTC;
  const frac = (s % SATS_PER_BTC).toString().padStart(8, "0").replace(/0+$/, "");
  return `${int.toLocaleString("en-US")}${frac ? `.${frac}` : ""}`;
}

const RUNGS = [
  { btc: "1", sats: "100,000,000", note: "one bitcoin" },
  { btc: "0.1", sats: "10,000,000", note: "" },
  { btc: "0.01", sats: "1,000,000", note: "" },
  { btc: "0.001", sats: "100,000", note: "" },
  { btc: "0.0001", sats: "10,000", note: "" },
  { btc: "0.00001", sats: "1,000", note: "" },
  { btc: "0.000001", sats: "100", note: "" },
  { btc: "0.0000001", sats: "10", note: "" },
  { btc: "0.00000001", sats: "1", note: "one satoshi, the smallest on-chain unit" },
];

const PRESETS: { label: string; text: string; unit: Unit }[] = [
  { label: "1 sat", text: "1", unit: "sats" },
  { label: "A coffee", text: "4,000", unit: "sats" },
  { label: "0.01 BTC", text: "0.01", unit: "btc" },
  { label: "The pizzas", text: "10000", unit: "btc" },
];

export function SatsConverter() {
  const id = useId();
  const [unit, setUnit] = useState<Unit>("sats");
  const [text, setText] = useState("4,000");
  const parsed = parse(text, unit);
  const sats = parsed.ok ? parsed.sats : null;

  // Which rung the amount sits on: its number of digits in sats.
  const digits = sats && sats > 0n ? sats.toString().length - 1 : null;
  const rung = digits === null ? null : 8 - Math.min(8, digits);
  const overOne = sats !== null && sats > SATS_PER_BTC;

  // Roll the answer through orders of magnitude rather than counting up linearly.
  const target = sats === null ? 0 : Math.log10(Number(sats) + 1);
  const rolled = useTween(target, { duration: 420 });
  const live = sats === null ? null : rolled === target ? sats : BigInt(Math.max(0, Math.round(10 ** rolled - 1)));

  function switchTo(next: Unit) {
    if (next === unit) return;
    if (sats !== null) setText(next === "sats" ? fmtSats(sats) : fmtBtc(sats));
    setUnit(next);
  }

  const cols = "grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)_auto] items-center gap-x-3 @xl:grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto] @xl:gap-x-4";

  return (
    <div>
      {/* The converter. */}
      <div className="flex items-stretch border-[0.5px] border-rule bg-paper focus-within:border-ink">
        <label htmlFor={`${id}-amt`} className="sr-only">Amount in {unit === "btc" ? "bitcoin" : "satoshis"}</label>
        <input
          id={`${id}-amt`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          aria-describedby={`${id}-out`}
          aria-invalid={!parsed.ok || undefined}
          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 font-sans tabular-nums text-[17px] outline-none"
        />
        <div role="group" aria-label="Unit" className="flex shrink-0 border-l-[0.5px] border-rule">
          {(["sats", "btc"] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={unit === u}
              onClick={() => switchTo(u)}
              className="px-3 text-[13px] text-ink-3 transition-colors duration-150 aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {u === "btc" ? "BTC" : "sats"}
            </button>
          ))}
        </div>
      </div>

      <p id={`${id}-out`} className="mt-3 min-h-[2.75rem]" aria-live="polite">
        {parsed.ok ? (
          <>
            <span className="meta text-ink-3">equals</span>{" "}
            <span className="font-sans tabular-nums text-[22px] font-semibold tracking-[-0.01em] text-accent">
              {unit === "btc" ? `${fmtSats(live!)} sats` : `${fmtBtc(live!)} BTC`}
            </span>
          </>
        ) : (
          <span key={parsed.why} className="chart-swap block text-[13px] text-ink-2">{parsed.why}</span>
        )}
      </p>

      <div className="mt-1 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`${chip} border-rule`}
            aria-pressed={unit === p.unit && text.replace(/,/g, "") === p.text.replace(/,/g, "")}
            onClick={() => {
              setUnit(p.unit);
              setText(p.text);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* The ladder, with the amount's rung lit. */}
      <div className={`${cols} mt-6 border-b-[0.5px] border-rule pb-2`}>
        <Tag>BTC</Tag>
        <span aria-hidden="true" />
        <span className="text-right"><Tag>Satoshis</Tag></span>
      </div>
      <ol>
        {RUNGS.map((r, i) => {
          const lit = i === rung;
          return (
            <li
              key={r.btc}
              aria-current={lit ? "true" : undefined}
              className={`${cols} py-1.5 transition-colors duration-200 ${lit ? "text-accent" : rung === null ? "" : "text-ink-3"}`}
            >
              <span className="min-w-0 truncate font-sans tabular-nums text-[13px] @xl:text-[14px]">{r.btc}</span>
              <span className="min-w-0" aria-hidden="true">
                <span
                  className={`chart-grow block h-2 transition-colors duration-200 ${lit ? "bg-accent" : "bg-ink"} ${rung !== null && !lit ? "opacity-25" : ""}`}
                  style={{ width: `${Math.max(2, (8 - i) * 12.5)}%`, ...delay(200 + i * 60) }}
                />
              </span>
              <span className="text-right font-sans tabular-nums text-[13px] @xl:text-[14px]">{r.sats}</span>
              {(r.note || (lit && i === 0 && overOne)) && (
                <span className="col-span-2 col-start-2 text-[12px] text-ink-3">
                  {lit && i === 0 && overOne ? "more than one bitcoin" : r.note}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-[13px] text-ink-3">Each step down is a factor of ten. Bar length shows the number of digits, not the amount.</p>
    </div>
  );
}

/* ================================ Mining pool ================================ */

const MINERS = ["A", "B", "C", "D", "E", "F"];
/** Each miner's share of the pool's hash power, in per cent. Example numbers. */
const POWER = [28, 13, 19, 6, 23, 11];
const ROUND_SHARES = 31;
const REWARD = 3.125;
const POOL_FEE = 0.02;

/** Hand out a round's shares at random, in proportion to hash power. */
function drawShares() {
  const out = MINERS.map(() => 0);
  for (let n = 0; n < ROUND_SHARES; n++) {
    let roll = Math.random() * 100;
    let i = 0;
    while (roll >= POWER[i]) roll -= POWER[i++];
    out[i]++;
  }
  return out;
}

function Payout({ btc }: { btc: number }) {
  const v = useTween(btc, { duration: 600 });
  return <>{v.toFixed(3)}</>;
}

export function PoolPayouts() {
  const reduced = useReducedMotion();
  const [shares, setShares] = useState([9, 4, 6, 2, 7, 3]);
  const [lucky, setLucky] = useState<{ m: number; j: number } | null>(null);
  const [round, setRound] = useState(0);
  const [mining, setMining] = useState(false);
  // Payouts change only once the block is found, not while shares are still arriving.
  const [paidFor, setPaidFor] = useState([9, 4, 6, 2, 7, 3]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const total = paidFor.reduce((a, b) => a + b, 0);
  const pot = REWARD * (1 - POOL_FEE);
  const pay = paidFor.map((s) => (pot * s) / total);

  function findBlock() {
    if (mining) return;
    const next = drawShares();
    // The winning hash is just one of the round's shares, each equally likely.
    let pick = Math.floor(Math.random() * ROUND_SHARES);
    let m = 0;
    while (pick >= next[m]) pick -= next[m++];
    setShares(next);
    setRound((r) => r + 1);
    if (reduced) {
      setLucky({ m, j: pick });
      setPaidFor(next);
      return;
    }
    setLucky(null);
    setMining(true);
    timer.current = setTimeout(() => {
      setLucky({ m, j: pick });
      setPaidFor(next);
      setMining(false);
    }, 1100);
  }

  // Shares arrive in one stream across all miners, as they would at the pool.
  let order = 0;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 border-b-[0.5px] border-rule pb-2">
        <Tag>Shares this round</Tag>
        <Tag>Paid, BTC</Tag>
      </div>
      <ul className="divide-y-[0.5px] divide-rule">
        {MINERS.map((name, i) => (
          <li key={name} className="grid grid-cols-[3.75rem_minmax(0,1fr)_3.5rem] items-center gap-x-3 py-2">
            <span className={`font-sans tabular-nums text-[12px] transition-colors duration-200 ${lucky?.m === i ? "text-accent" : "text-ink-3"}`}>
              miner {name}
              <span className="block text-[11px] text-ink-3">{POWER[i]}% power</span>
            </span>
            <span className="flex min-h-2.5 flex-wrap gap-[3px]" role="img" aria-label={`${shares[i]} shares`}>
              {Array.from({ length: shares[i] }).map((_, j) => {
                const win = lucky?.m === i && lucky.j === j;
                const d = order++ * 30;
                return (
                  <span key={`${round}-${j}`} className="chart-drop relative h-2.5 w-2.5" style={delay(round === 0 ? 300 + d : d)}>
                    <span className={`absolute inset-0 transition-colors duration-200 ${win ? "bg-accent" : "bg-ink"}`} />
                    {win && <span className="chart-pulse absolute inset-0 bg-accent" aria-hidden="true" />}
                  </span>
                );
              })}
            </span>
            <span className={`text-right font-sans tabular-nums text-[14px] ${lucky?.m === i ? "text-accent" : ""}`}>
              <Payout btc={pay[i]} />
            </span>
          </li>
        ))}
      </ul>

      <button type="button" onClick={findBlock} disabled={mining} className="press bloom mt-4 w-full bg-ink px-4 py-2.5 text-[14px] font-medium text-paper disabled:opacity-60">
        {mining ? "Hashing…" : round === 0 ? "Find a block" : "Find another block"}
      </button>

      <p key={`${round}-${lucky ? "found" : "wait"}`} className="chart-swap mt-3 text-[13px] leading-relaxed text-ink-2" aria-live="polite">
        {lucky
          ? `Miner ${MINERS[lucky.m]}'s share was the winning hash, but the pool pays by shares: ${MINERS[lucky.m]} gets ${pay[lucky.m].toFixed(3)} BTC, not the whole ${REWARD}. Everyone who hashed is paid, every block.${
              paidFor.some((n) => n === 0)
                ? ` Miner ${MINERS[paidFor.findIndex((n) => n === 0)]} sent no shares this round, so gets nothing this time.`
                : ""
            }`
          : mining
            ? "Miners send in shares, easier hashes that prove they are working. One of them will meet the real target."
            : `Each block's ${REWARD} BTC, minus a ${POOL_FEE * 100}% pool fee, is split by shares. Example numbers, leaving out transaction fees.`}
      </p>
    </div>
  );
}

/* ============================== Hash rate ladder ============================== */

const FALLBACK_NETWORK = 950e18; // about 950 EH/s, late 2026

const LADDER = [
  { u: "H/s", p: 0, words: "one guess", note: "Working SHA-256 out with pencil and paper manages well under one hash a day." },
  { u: "kH/s", p: 3, words: "a thousand guesses", note: "" },
  { u: "MH/s", p: 6, words: "a million guesses", note: "A laptop processor, roughly: how bitcoin was mined in 2009." },
  { u: "GH/s", p: 9, words: "a billion guesses", note: "The first chips built only for mining, around 2013." },
  { u: "TH/s", p: 12, words: "a trillion guesses", note: "A modern mining machine does a few hundred TH/s." },
  { u: "PH/s", p: 15, words: "a quadrillion guesses", note: "About five modern machines together." },
  { u: "EH/s", p: 18, words: "a quintillion guesses", note: "A big mining company. The network is hundreds of these." },
  { u: "ZH/s", p: 21, words: "a sextillion guesses", note: "The whole Bitcoin network, give or take." },
];
const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => String(n).split("").map((d) => SUPERSCRIPT[Number(d)]).join("");

const YEAR = 365.25 * 86_400;
const UNIVERSE_YEARS = 13.8e9;

/** A duration in seconds, in words a person can picture. */
function duration(sec: number) {
  if (sec < 1.5) return "about a second";
  if (sec < 90) return `about ${Math.round(sec)} seconds`;
  if (sec < 5400) return `about ${Math.round(sec / 60)} minutes`;
  if (sec < 172_800) return `about ${Math.round(sec / 3600)} hours`;
  if (sec < YEAR * 1.5) return `about ${Math.round(sec / 86_400)} days`;
  const y = sec / YEAR;
  const scales: [number, string][] = [[1e12, "trillion"], [1e9, "billion"], [1e6, "million"], [1e3, "thousand"]];
  for (const [n, w] of scales) if (y >= n) return `about ${Math.round(y / n).toLocaleString("en-US")} ${w} years`;
  return `about ${Math.round(y)} years`;
}

function prettyRate(h: number) {
  const step = LADDER.findLast((x) => h >= 10 ** x.p) ?? LADDER[0];
  return `${(h / 10 ** step.p).toFixed(h / 10 ** step.p < 10 ? 2 : 0)} ${step.u}`;
}

export function HashrateLadder() {
  const [pick, setPick] = useState(4);
  const [network, setNetwork] = useState<{ rate: number; live: boolean }>({ rate: FALLBACK_NETWORK, live: false });
  useEffect(() => {
    let alive = true;
    fetch("/api/pulse")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && typeof d?.hashrate === "number" && d.hashrate > 0) setNetwork({ rate: d.hashrate, live: true });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const step = LADDER[pick];
  const seconds = network.rate / 10 ** step.p;
  // Roll the time through orders of magnitude as you move between units.
  const rolled = useTween(Math.log10(seconds), { duration: 520 });
  const shown = duration(10 ** rolled);
  const netIndex = LADDER.findLastIndex((x) => network.rate >= 10 ** x.p);
  const beyondUniverse = seconds / YEAR > UNIVERSE_YEARS;

  return (
    <div>
      <div role="group" aria-label="Choose a hash rate unit" className="grid grid-cols-8 gap-[0.5px] bg-rule">
        {LADDER.map((x, i) => {
          const on = i === pick;
          return (
            <button
              key={x.u}
              type="button"
              aria-pressed={on}
              onClick={() => setPick(i)}
              className={`press flex min-h-32 flex-col justify-end px-1 pb-2 pt-2 text-left transition-colors duration-200 @xl:min-h-36 @xl:px-2 ${on ? "bg-ink text-paper" : "bg-paper-2 hover:bg-paper-3"}`}
            >
              <span
                aria-hidden="true"
                className={`chart-grow-up mb-2 block w-full transition-colors duration-200 ${on ? "bg-accent" : "bg-ink"}`}
                style={{ height: `${4 + i * 8}px`, ...delay(200 + i * 70) }}
              />
              <span className="font-sans tabular-nums text-[10px] opacity-70 @xl:text-[11px]">10{sup(x.p)}</span>
              <span className="text-[12px] font-semibold @xl:text-[14px]">{x.u}</span>
            </button>
          );
        })}
      </div>
      {/* Where the network sits on the ladder, from live data when available. */}
      <div aria-hidden="true" className="grid grid-cols-8 gap-[0.5px]">
        {LADDER.map((x, i) => (
          <span key={x.u} className="pt-1 text-center font-sans text-[10px] text-accent">{i === netIndex ? "▲ network" : ""}</span>
        ))}
      </div>

      <div key={pick} className="chart-swap mt-4 border-[0.5px] border-rule p-4" aria-live="polite">
        <p className="text-[15px] leading-snug">
          <span className="font-semibold">1 {step.u}</span> is {step.words} a second.
        </p>
        <p className="mt-2 text-[15px] leading-snug text-ink-2">
          At this speed, one second of the whole network&apos;s work would take{" "}
          <span className="font-sans tabular-nums text-accent">{shown}</span>
          {beyondUniverse ? ", longer than the universe has existed." : "."}
        </p>
        {step.note && <p className="mt-3 text-[13px] text-ink-3">{step.note}</p>}
      </div>
      <p className="mt-3 font-sans tabular-nums text-[12px] text-ink-3">
        Network {network.live ? "now" : "lately"}: about {prettyRate(network.rate)}
        {network.live ? ", three-day average." : "."}
      </p>
    </div>
  );
}
