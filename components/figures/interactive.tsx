"use client";

import { useEffect, useId, useRef, useState } from "react";

/* Shared: real SHA-256 via the Web Crypto API. */
async function sha256Hex(input: string | Uint8Array): Promise<string> {
  const data = typeof input === "string" ? new TextEncoder().encode(input) : input;
  const buf = await crypto.subtle.digest("SHA-256", data as BufferSource);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}
async function sha256d(input: string): Promise<string> {
  const first = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  const second = await crypto.subtle.digest("SHA-256", first);
  return Array.from(new Uint8Array(second), (b) => b.toString(16).padStart(2, "0")).join("");
}
function bitDiff(a: string, b: string): number {
  if (a.length !== b.length) return 0;
  let n = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) {
      n += x & 1;
      x >>= 1;
    }
  }
  return n;
}
const cryptoAvailable = () => typeof crypto !== "undefined" && !!crypto.subtle;

/* ------------------------------------------------------------------ */
/* SHA-256: type anything, see the fingerprint and the avalanche.       */
/* ------------------------------------------------------------------ */
export function Sha256Live() {
  const id = useId();
  const [text, setText] = useState("Down the rabbit hole");
  const [double, setDouble] = useState(false);
  const [hash, setHash] = useState("");
  const [prev, setPrev] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!cryptoAvailable()) {
      setError(true);
      return;
    }
    let cancelled = false;
    (double ? sha256d(text) : sha256Hex(text)).then((h) => {
      if (cancelled) return;
      setHash((old) => {
        setPrev(old);
        return h;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [text, double]);

  const changed = prev && hash ? bitDiff(prev, hash) : null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label htmlFor={`${id}-in`} className="meta text-ink-3">Input</label>
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-2">
          <input type="checkbox" checked={double} onChange={(e) => setDouble(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
          Hash twice, as Bitcoin does (SHA256d)
        </label>
      </div>
      <input
        id={`${id}-in`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        autoComplete="off"
        className="mt-2 w-full border-[0.5px] border-rule bg-paper px-4 py-3 font-sans tabular-nums text-[16px] text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      <div className="mt-6 flex items-baseline justify-between">
        <span className="meta text-ink-3">SHA-256{double ? "d" : ""} output · 256 bits</span>
        <span className="meta text-accent" aria-live="polite">
          {changed !== null && changed > 0 ? `${changed} of 256 bits flipped` : ""}
        </span>
      </div>
      {error ? (
        <p className="mt-2 text-[14px] text-ink-2">Your browser doesn't allow cryptography on this page (it needs a secure connection), so the live demo is unavailable.</p>
      ) : (
        <p className="mt-2 break-all font-sans tabular-nums text-[15px] leading-relaxed @xl:text-[18px]" aria-live="polite" aria-atomic="true">
          {hash
            ? hash.split("").map((c, i) => (
                <span key={i} className={prev && prev[i] !== c ? "text-accent" : "text-ink"}>
                  {c}
                </span>
              ))
            : "…"}
        </p>
      )}
      <p className="mt-4 text-[13px] text-ink-3">
        Characters that changed since your last edit are highlighted. Try changing a single letter.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Proof of work: search for a nonce whose hash starts with N zeros.   */
/* ------------------------------------------------------------------ */
export function PowMiner() {
  const id = useId();
  const [data, setData] = useState("Alice pays Bob 1 BTC");
  const [zeros, setZeros] = useState(3);
  const [state, setState] = useState<"idle" | "mining" | "found" | "stopped">("idle");
  const [nonce, setNonce] = useState(0);
  const [hash, setHash] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const run = useRef(0);

  useEffect(() => () => {
    run.current++; // stop any loop on unmount
  }, []);

  async function start() {
    if (!cryptoAvailable()) return;
    const token = ++run.current;
    setState("mining");
    const prefix = "0".repeat(zeros);
    const t0 = performance.now();
    let n = 0;
    const BATCH = 400;
    while (run.current === token) {
      const batch = await Promise.all(
        Array.from({ length: BATCH }, (_, k) => sha256Hex(`${data}${n + k}`)),
      );
      const hit = batch.findIndex((h) => h.startsWith(prefix));
      if (hit >= 0) {
        if (run.current !== token) return;
        setNonce(n + hit);
        setHash(batch[hit]);
        setElapsed(performance.now() - t0);
        setState("found");
        return;
      }
      n += BATCH;
      setNonce(n);
      setHash(batch[BATCH - 1]);
      setElapsed(performance.now() - t0);
      await new Promise((r) => setTimeout(r, 0)); // yield so the page stays responsive
    }
  }
  function stop() {
    run.current++;
    setState("stopped");
  }
  function reset() {
    run.current++;
    setState("idle");
    setNonce(0);
    setHash("");
    setElapsed(0);
  }

  const expected = Math.pow(16, zeros);
  const mining = state === "mining";

  return (
    <div>
      <div className="grid gap-4 @xl:grid-cols-[1fr_auto] @xl:items-end">
        <div>
          <label htmlFor={`${id}-data`} className="meta text-ink-3">Block data</label>
          <input
            id={`${id}-data`}
            value={data}
            disabled={mining}
            onChange={(e) => {
              setData(e.target.value);
              if (state !== "idle") reset();
            }}
            className="mt-2 h-[50px] w-full border-[0.5px] border-rule bg-paper px-4 font-sans tabular-nums text-[16px] text-ink outline-none disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
        </div>
        <div>
          <span id={`${id}-zeros`} className="meta block text-ink-3">Leading zeros</span>
          <div role="radiogroup" aria-labelledby={`${id}-zeros`} className="mt-2 inline-flex border-[0.5px] border-rule">
            {[1, 2, 3, 4].map((z) => (
              <button
                key={z}
                type="button"
                role="radio"
                disabled={mining}
                aria-checked={zeros === z}
                onClick={() => {
                  setZeros(z);
                  if (state !== "idle") reset();
                }}
                className={`press h-[48px] w-12 font-sans tabular-nums text-[15px] transition-colors disabled:opacity-60 [&:not(:first-child)]:border-l-[0.5px] [&:not(:first-child)]:border-rule ${
                  zeros === z ? "bg-accent text-on-accent" : "bg-paper hover:bg-paper-3"
                }`}
              >
                {z}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-[0.5px] bg-rule @xl:grid-cols-3">
        <Stat label="Nonce tried" value={nonce.toLocaleString("en-US")} />
        <Stat label="Expected tries" value={`~${expected.toLocaleString("en-US")}`} />
        <Stat label="Time" value={`${(elapsed / 1000).toFixed(2)} s`} />
      </div>

      <p className="meta mt-6 text-ink-3">sha256( data + nonce )</p>
      <p className="mt-1 break-all font-sans tabular-nums text-[14px] leading-relaxed @xl:text-[16px]" aria-live="polite" aria-atomic="true">
        {hash ? (
          <>
            <span className={state === "found" ? "bg-accent text-on-accent" : "text-ink-3"}>{hash.slice(0, zeros)}</span>
            <span className={state === "found" ? "text-ink" : "text-ink-3"}>{hash.slice(zeros)}</span>
          </>
        ) : (
          <span className="text-ink-3">Press start to begin guessing.</span>
        )}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {mining ? (
          <button type="button" onClick={stop} className="press border-[0.5px] border-rule px-5 py-3 text-[15px] font-medium bloom">
            Stop
          </button>
        ) : (
          <button type="button" onClick={start} className="press bg-ink px-5 py-3 text-[15px] font-medium text-paper bloom">
            {state === "found" || state === "stopped" ? "Mine again" : "Start mining"}
          </button>
        )}
        <p className="text-[14px] text-ink-2" role="status">
          {state === "found" && <>Found it: nonce <span className="font-sans tabular-nums">{nonce.toLocaleString("en-US")}</span>. Checking it takes one hash.</>}
          {state === "mining" && "Guessing…"}
          {state === "stopped" && "Stopped."}
        </p>
      </div>
      <p className="mt-4 text-[13px] text-ink-3">
        Bitcoin's real target needs roughly twenty leading hex zeros at current difficulty. Each extra zero multiplies the work by 16.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-paper-2 px-4 py-3">
      <p className="meta text-ink-3">{label}</p>
      <p className="mt-1 font-sans tabular-nums text-[18px] tabular-nums">{value}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Lightning channel: move the balance; capacity never changes.        */
/* ------------------------------------------------------------------ */
const CAPACITY = 1_000_000;

export function ChannelBalance() {
  const id = useId();
  const [alice, setAlice] = useState(700_000);
  const [states, setStates] = useState(1);
  const bob = CAPACITY - alice;

  function move(to: number) {
    const v = Math.max(0, Math.min(CAPACITY, to));
    if (v !== alice) {
      setAlice(v);
      setStates((s) => s + 1);
    }
  }

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <div>
          <p className="font-semibold">Alice</p>
          <p className="font-sans tabular-nums text-[15px] tabular-nums">{alice.toLocaleString("en-US")} sats</p>
        </div>
        <p className="meta hidden text-ink-3 @xl:block">capacity {CAPACITY.toLocaleString("en-US")} sats</p>
        <div className="text-right">
          <p className="font-semibold">Bob</p>
          <p className="font-sans tabular-nums text-[15px] tabular-nums">{bob.toLocaleString("en-US")} sats</p>
        </div>
      </div>

      <div className="relative mt-4 h-10 border-[0.5px] border-rule" aria-hidden="true">
        <div
          className="absolute inset-y-0 left-0 bg-ink transition-[width] duration-300 ease-[var(--ease-out)]"
          style={{ width: `${(alice / CAPACITY) * 100}%` }}
        />
        <div
          className="absolute inset-y-0 right-0 bg-accent transition-[width] duration-300 ease-[var(--ease-out)]"
          style={{ width: `${(bob / CAPACITY) * 100}%` }}
        />
      </div>
      <label htmlFor={`${id}-r`} className="sr-only">Alice's share of the channel, in sats</label>
      <input
        id={`${id}-r`}
        type="range"
        min={0}
        max={CAPACITY}
        step={10_000}
        value={alice}
        onChange={(e) => move(Number(e.target.value))}
        className="mt-3 w-full accent-[var(--accent)]"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => move(alice - 50_000)} disabled={alice < 50_000} className="press border-[0.5px] border-rule px-4 py-2.5 text-[14px] bloom disabled:opacity-40">
          Alice pays Bob 50,000
        </button>
        <button type="button" onClick={() => move(alice + 50_000)} disabled={bob < 50_000} className="press border-[0.5px] border-rule px-4 py-2.5 text-[14px] bloom disabled:opacity-40">
          Bob pays Alice 50,000
        </button>
      </div>

      <dl className="mt-6 grid gap-[0.5px] bg-rule @xl:grid-cols-3">
        <div className="bg-paper-2 px-4 py-3">
          <dt className="meta text-ink-3">Channel state</dt>
          <dd className="mt-1 font-sans tabular-nums text-[18px] tabular-nums" aria-live="polite">#{states}</dd>
        </div>
        <div className="bg-paper-2 px-4 py-3">
          <dt className="meta text-ink-3">On-chain transactions</dt>
          <dd className="mt-1 font-sans tabular-nums text-[18px]">1 <span className="text-[13px] text-ink-3">(the opening)</span></dd>
        </div>
        <div className="bg-paper-2 px-4 py-3">
          <dt className="meta text-ink-3">Old states revoked</dt>
          <dd className="mt-1 font-sans tabular-nums text-[18px] tabular-nums">{states - 1}</dd>
        </div>
      </dl>
      <p className="mt-4 text-[13px] text-ink-3">
        Each move is a new commitment that both sides sign. Nothing is broadcast until the channel closes. The total never changes, only who owns how much of it.
      </p>
    </div>
  );
}
