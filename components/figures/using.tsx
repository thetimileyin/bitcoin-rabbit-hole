"use client";

/**
 * Figures for the practical topics: wallets, keys, buying, sending, scams.
 * Static diagrams are HTML so they reflow; three are interactive (fees, scams, address checksum).
 * Every value is protocol fact or labelled as illustrative.
 */
import { useEffect, useState } from "react";
import { Tag } from "./Frame";
import { chip, Readout, Slider } from "./kit";

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */

function Box({ children, accent, className = "" }: { children: React.ReactNode; accent?: boolean; className?: string }) {
  return (
    <div className={`border-[0.5px] bg-paper p-4 ${accent ? "border-accent" : "border-rule"} ${className}`}>{children}</div>
  );
}

function Down() {
  return (
    <div aria-hidden="true" className="flex justify-center py-1.5 text-ink-3">
      <svg width="10" height="18" viewBox="0 0 10 18"><path d="M5 0v16M1 12l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="0.75" /></svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* keys-not-coins                                                      */
/* ------------------------------------------------------------------ */

export function KeysNotCoins() {
  const lockers = [
    { amt: "0.0400", mine: true },
    { amt: "1.2000" },
    { amt: "0.0031", mine: true },
    { amt: "0.5500" },
    { amt: "0.0900" },
    { amt: "0.0125", mine: true },
  ];
  return (
    <div className="grid gap-5 @xl:grid-cols-[1fr_auto_14rem] @xl:items-center">
      <div>
        <Tag>The ledger, copied on every node</Tag>
        <ul className="mt-3 grid grid-cols-3 gap-2">
          {lockers.map((l, i) => (
            <li
              key={i}
              className={`border-[0.5px] px-2.5 py-3 font-sans tabular-nums text-[13px] ${
                l.mine ? "border-accent bg-accent-soft text-ink" : "border-rule bg-paper text-ink-3"
              }`}
            >
              <span className="block text-[11px] text-ink-3">coin</span>
              {l.amt}
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="hidden text-ink-3 @xl:block">
        <svg width="40" height="12" viewBox="0 0 40 12"><path d="M40 6H2M6 2 2 6l4 4" fill="none" stroke="currentColor" strokeWidth="0.75" /></svg>
      </div>
      <Box accent>
        <Tag accent>Your wallet</Tag>
        <ul className="mt-3 space-y-1.5 font-sans tabular-nums text-[13px]">
          {["key 1", "key 2", "key 3"].map((k) => (
            <li key={k} className="flex items-center gap-2">
              <span aria-hidden="true" className="text-accent">⌐</span>
              {k}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] leading-snug text-ink-2">
          Balance: <span className="font-sans tabular-nums text-ink">0.0556 BTC</span>, the coins its keys unlock.
        </p>
      </Box>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* seed-to-keys                                                        */
/* ------------------------------------------------------------------ */

/** Deliberately unusable: "porcupine" has nine letters and the standard list stops at eight. */
const EXAMPLE_WORDS = ["orbit", "maple", "harbour", "velvet", "candle", "rocket", "meadow", "anchor", "silver", "puzzle", "lantern", "porcupine"];

export function SeedToKeys() {
  return (
    <div>
      <Box>
        <div className="flex items-baseline justify-between gap-3">
          <Tag>12 words</Tag>
          <span className="meta text-ink-3">Example only</span>
        </div>
        <ol className="mt-3 grid grid-cols-3 gap-x-4 gap-y-1.5 @xl:grid-cols-6">
          {EXAMPLE_WORDS.map((w, i) => (
            <li key={w} className="font-sans text-[13px]">
              <span className="mr-1.5 tabular-nums text-ink-3">{i + 1}</span>
              {w}
            </li>
          ))}
        </ol>
      </Box>
      <Down />
      <Box accent className="text-center">
        <Tag accent>One seed</Tag>
        <p className="mt-1 font-sans tabular-nums text-[13px] text-ink-2">a 512-bit number, the root of every key</p>
      </Box>
      <Down />
      <div className="grid grid-cols-2 gap-2 @xl:grid-cols-4">
        {["key 0 → bc1q…7x", "key 1 → bc1q…m2", "key 2 → bc1q…ad", "key 3 → bc1q…9k"].map((k) => (
          <div key={k} className="border-[0.5px] border-rule bg-paper px-3 py-2.5 font-sans tabular-nums text-[12px] text-ink-2">
            {k}
          </div>
        ))}
      </div>
      <p className="mt-4 text-[13px] leading-snug text-ink-2">
        Same words, same order, same keys, in any compatible wallet. That is why the words are the whole backup.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* custody-compare                                                     */
/* ------------------------------------------------------------------ */

export function CustodyCompare() {
  const rows = [
    { q: "Who holds the keys?", them: "The company", you: "You" },
    { q: "Who can freeze it?", them: "The company, or anyone who can order it to", you: "Nobody" },
    { q: "If you forget your password", them: "Reset it by email", you: "Restore from your seed phrase" },
    { q: "If you lose the seed phrase", them: "Not your problem", you: "It's gone" },
    { q: "If the company fails", them: "You may get back part, or nothing", you: "No effect" },
  ];
  return (
    <div className="overflow-hidden border-[0.5px] border-rule">
      <div className="grid grid-cols-[1fr_1fr_1fr] bg-paper-2 text-[13px]">
        <span className="p-3" />
        <span className="meta p-3 text-ink-3">A company</span>
        <span className="meta p-3 text-accent">You</span>
      </div>
      <dl className="divide-y-[0.5px] divide-rule border-t-[0.5px] border-rule bg-paper">
        {rows.map((r) => (
          <div key={r.q} className="grid grid-cols-[1fr_1fr_1fr] text-[13px] leading-snug">
            <dt className="p-3 font-medium">{r.q}</dt>
            <dd className="p-3 text-ink-2">{r.them}</dd>
            <dd className="p-3">{r.you}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* where-fees-hide (interactive)                                       */
/* ------------------------------------------------------------------ */

/** Amounts and fixed fees per currency, so the calculator reads naturally wherever you are. */
const MONEY = {
  GBP: { sym: "£", preset: 100, max: 2000, step: 10, fixed: 1.5 },
  USD: { sym: "$", preset: 100, max: 2000, step: 10, fixed: 2 },
  EUR: { sym: "€", preset: 100, max: 2000, step: 10, fixed: 1.8 },
  NGN: { sym: "₦", preset: 150000, max: 3000000, step: 10000, fixed: 3000 },
  GHS: { sym: "GH₵", preset: 1500, max: 30000, step: 100, fixed: 25 },
} as const;
type Money = keyof typeof MONEY;

/** Illustrative rates only: real ones vary by provider and country. */
const ROUTES = [
  { id: "exchange", label: "Exchange", trading: 0.25, spread: 0.1, card: 0, withdraw: true },
  { id: "app", label: "App", trading: 0.5, spread: 1.5, card: 0, withdraw: true },
  { id: "card", label: "App with card", trading: 0.5, spread: 1.5, card: 3, withdraw: true },
  { id: "atm", label: "ATM", trading: 0, spread: 10, card: 0, withdraw: false },
] as const;

function readMoney(): Money {
  try {
    const saved = localStorage.getItem("brh:currency");
    if (saved && saved in MONEY) return saved as Money;
  } catch {}
  return "GBP";
}

export function WhereFeesHide() {
  const [cur, setCur] = useState<Money>("GBP");
  const [amount, setAmount] = useState<number>(MONEY.GBP.preset);
  const [route, setRoute] = useState<(typeof ROUTES)[number]["id"]>("app");

  useEffect(() => {
    const c = readMoney();
    setCur(c);
    setAmount(MONEY[c].preset);
  }, []);

  const m = MONEY[cur];
  const r = ROUTES.find((x) => x.id === route)!;
  const card = (amount * r.card) / 100;
  const trading = ((amount - card) * r.trading) / 100;
  const spread = ((amount - card - trading) * r.spread) / 100;
  const withdraw = r.withdraw ? Math.min(m.fixed, amount) : 0;
  const kept = Math.max(0, amount - card - trading - spread - withdraw);
  const lost = amount - kept;

  const fmt = (v: number) =>
    `${m.sym}${v.toLocaleString("en-GB", { minimumFractionDigits: v < 100 && v % 1 ? 2 : 0, maximumFractionDigits: v >= 1000 ? 0 : 2 })}`;

  const parts = [
    { k: "In your wallet", v: kept, cls: "bg-ink" },
    { k: "Card fee", v: card, cls: "bg-accent" },
    { k: "Trading fee", v: trading, cls: "bg-accent/70" },
    { k: "Spread", v: spread, cls: "bg-accent/45" },
    { k: "Withdrawal", v: withdraw, cls: "bg-accent/25" },
  ].filter((p) => p.v > 0);

  return (
    <div>
      <div role="group" aria-label="How you buy" className="flex flex-wrap gap-2">
        {ROUTES.map((x) => (
          <button key={x.id} type="button" aria-pressed={route === x.id} onClick={() => setRoute(x.id)} className={`${chip} border-rule`}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="mt-5">
        <Slider
          label="You spend"
          value={amount}
          shown={fmt(amount)}
          min={m.step}
          max={m.max}
          step={m.step}
          valuetext={fmt(amount)}
          onChange={setAmount}
        />
      </div>
      <div className="mt-6 flex h-6 w-full overflow-hidden" aria-hidden="true">
        {parts.map((p) => (
          <span
            key={p.k}
            className={`${p.cls} h-full transition-[width] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none`}
            style={{ width: `${(p.v / amount) * 100}%` }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-ink-2">
        {parts.map((p) => (
          <li key={p.k} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-2 ${p.cls}`} />
            {p.k} <span className="font-sans tabular-nums text-ink">{fmt(p.v)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-5 grid grid-cols-2 gap-[0.5px] bg-rule">
        <Readout label="Ends up as bitcoin">{fmt(kept)}</Readout>
        <Readout label="Total cost" accent>
          {fmt(lost)} · {Number(((lost / amount) * 100).toFixed(1))}%
        </Readout>
      </dl>
      <p className="mt-3 text-[12px] leading-snug text-ink-3">
        Illustrative rates. Real fees vary by provider and country, and a fixed withdrawal fee weighs most on small amounts.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* spot-the-scam (interactive)                                         */
/* ------------------------------------------------------------------ */

const MESSAGES = [
  {
    from: "Wallet Support",
    via: "Direct message",
    text: "Hi! We noticed a sync error on your wallet. To fix it, please verify your 12 recovery words at the link below.",
    scam: true,
    why: "Nobody legitimate ever asks for your recovery words. Real support doesn't message you first, either.",
  },
  {
    from: "Your wallet app",
    via: "During setup",
    text: "Write down these 12 words in order and keep them offline. They are the only way to restore this wallet.",
    scam: false,
    why: "This is how a real wallet shows you its seed phrase: once, on your own device, telling you to keep it offline.",
  },
  {
    from: "@Exchange_Official",
    via: "Social media",
    text: "Celebrating 10 years! Send 0.05 BTC to the address below and we'll send 0.1 BTC straight back. Ends in 30 minutes!",
    scam: true,
    why: "Nobody doubles your bitcoin. Urgency and a too-good offer are the classic signs, even from an official-looking account.",
  },
  {
    from: "Sam",
    via: "Dating app, three weeks of chatting",
    text: "My uncle's trading platform made me 40% last month. I can show you how. Just deposit through this link to start.",
    scam: true,
    why: "A friendly contact, high guaranteed returns and a platform you've never heard of: the pattern of investment and romance scams.",
  },
  {
    from: "Your exchange",
    via: "In the app, after you asked to withdraw",
    text: "You asked to withdraw 0.01 BTC to bc1q…k7d. Confirm in the app if this was you.",
    scam: false,
    why: "A confirmation of something you just did, inside the app itself. Still check the address matches the one you entered.",
  },
];

export function SpotTheScam() {
  const [answers, setAnswers] = useState<(boolean | null)[]>(MESSAGES.map(() => null));
  const done = answers.every((a) => a !== null);
  const right = answers.filter((a, i) => a === MESSAGES[i].scam).length;

  return (
    <div>
      <ol className="space-y-3">
        {MESSAGES.map((m, i) => {
          const a = answers[i];
          const correct = a !== null && a === m.scam;
          return (
            <li key={i} className="border-[0.5px] border-rule bg-paper p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="text-[14px] font-semibold">{m.from}</span>
                <span className="meta text-ink-3">{m.via}</span>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{m.text}</p>
              {a === null ? (
                <div className="mt-3 flex gap-2" role="group" aria-label={`Message ${i + 1}: scam or fine?`}>
                  {[
                    { v: true, l: "Scam" },
                    { v: false, l: "Looks fine" },
                  ].map((o) => (
                    <button
                      key={o.l}
                      type="button"
                      onClick={() => setAnswers((xs) => xs.map((x, j) => (j === i ? o.v : x)))}
                      className={`${chip} border-rule`}
                    >
                      {o.l}
                    </button>
                  ))}
                </div>
              ) : (
                <p className={`chart-fade mt-3 border-l-2 pl-3 text-[13px] leading-snug ${correct ? "border-ink" : "border-accent"}`} aria-live="polite">
                  <span className={`font-semibold ${correct ? "" : "text-accent"}`}>
                    {correct ? "Right." : "Not quite."} {m.scam ? "Scam." : "Fine."}
                  </span>{" "}
                  <span className="text-ink-2">{m.why}</span>
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {done && (
        <div className="chart-fade mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14px]">
            <span className="font-sans tabular-nums">{right} of {MESSAGES.length}</span> right.
          </p>
          <button type="button" onClick={() => setAnswers(MESSAGES.map(() => null))} className={`${chip} border-rule`}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* address-check (interactive): a real bech32 checksum                 */
/* ------------------------------------------------------------------ */

const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
/** A valid example address from the BIP 173 test vectors. */
const EXAMPLE_ADDRESS = "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4";

function polymod(values: number[]) {
  const GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
  let chk = 1;
  for (const v of values) {
    const top = chk >>> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ v;
    for (let i = 0; i < 5; i++) if ((top >>> i) & 1) chk ^= GEN[i];
  }
  return chk >>> 0;
}

/** True when a bech32 (version 0) address's checksum matches. */
function bech32Valid(addr: string) {
  const pos = addr.lastIndexOf("1");
  const hrp = addr.slice(0, pos);
  const data = [...addr.slice(pos + 1)].map((c) => CHARSET.indexOf(c));
  if (data.some((d) => d < 0)) return false;
  const expand = [...[...hrp].map((c) => c.charCodeAt(0) >> 5), 0, ...[...hrp].map((c) => c.charCodeAt(0) & 31)];
  return polymod([...expand, ...data]) === 1;
}

export function AddressCheck() {
  const [addr, setAddr] = useState(EXAMPLE_ADDRESS);
  const valid = bech32Valid(addr);
  const changed = [...addr].map((c, i) => c !== EXAMPLE_ADDRESS[i]);
  const prefix = 4; // "bc1q" stays fixed

  const bump = (i: number) => {
    const next = CHARSET[(CHARSET.indexOf(addr[i]) + 1) % CHARSET.length];
    setAddr(addr.slice(0, i) + next + addr.slice(i + 1));
  };

  return (
    <div>
      <p className="meta text-ink-3">Tap a character to mistype it</p>
      <div className="mt-3 flex flex-wrap gap-[3px] font-sans tabular-nums text-[15px] [font-variant-ligatures:no-contextual]" role="group" aria-label="Example address, one button per character">
        {[...addr].map((c, i) =>
          i < prefix ? (
            <span key={i} className="grid h-8 w-6 place-items-center text-ink-3">{c}</span>
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => bump(i)}
              aria-label={`Character ${i + 1}, ${c}${changed[i] ? ", changed" : ""}`}
              className={`grid h-8 w-6 place-items-center border-[0.5px] transition-colors duration-150 ${
                changed[i] ? "border-accent bg-accent text-on-accent" : "border-rule bg-paper hover:border-ink-3"
              }`}
            >
              {c}
            </button>
          ),
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className={`chart-swap text-[15px] font-semibold ${valid ? "" : "text-accent"}`} key={String(valid)}>
          {valid ? "Checksum matches. Wallets will send." : "Checksum fails. Wallets refuse to send."}
        </p>
        <button type="button" onClick={() => setAddr(EXAMPLE_ADDRESS)} disabled={addr === EXAMPLE_ADDRESS} className={`${chip} border-rule disabled:opacity-40`}>
          Reset
        </button>
      </div>
      <p className="mt-3 text-[12px] leading-snug text-ink-3">
        A real checksum, calculated as you type. It catches any mistake in up to four characters, but not an address swapped for someone else's valid one.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* fee-queue                                                           */
/* ------------------------------------------------------------------ */

export function FeeQueue() {
  // Illustrative mempool: fee rates in sat/vB, highest first.
  const waiting = [64, 52, 40, 33, 28, 21, 18, 14, 12, 9, 7, 5, 4, 3, 2, 2, 1, 1];
  const fits = 8;
  const yours = 12;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <Tag>Waiting payments, by fee rate</Tag>
        <span className="meta text-ink-3">Illustrative</span>
      </div>
      <ol className="mt-3 flex flex-wrap gap-1.5">
        {waiting.map((f, i) => (
          <li
            key={i}
            className={`grid h-10 w-12 place-items-center border-[0.5px] font-sans tabular-nums text-[12px] ${
              i < fits ? "border-ink bg-ink text-paper" : f === yours ? "border-accent text-accent" : "border-rule bg-paper text-ink-3"
            }`}
          >
            {f}
          </li>
        ))}
      </ol>
      <div className="mt-4 grid gap-3 text-[13px] leading-snug @xl:grid-cols-3">
        <p><span className="mr-1.5 inline-block size-2.5 bg-ink align-middle" /> Fit in the next block: the highest bids.</p>
        <p><span className="mr-1.5 inline-block size-2.5 border-[0.5px] border-accent align-middle" /> Yours at 12 sat/vB: likely the block after.</p>
        <p className="text-ink-2">A new block about every ten minutes, so the queue keeps moving.</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* key-pair                                                            */
/* ------------------------------------------------------------------ */

export function KeyPair() {
  const steps = [
    { k: "Private key", v: "a 256-bit secret number", note: "Never shared", accent: true },
    { k: "Public key", v: "a point on the secp256k1 curve", note: "Safe to share" },
    { k: "Address", v: "bc1q… a short, checksummed form", note: "Give it out to get paid" },
  ];
  return (
    <div>
      <ol className="grid gap-2 @xl:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.k} className="relative">
            <Box accent={s.accent} className="h-full">
              <Tag accent={s.accent}>{s.k}</Tag>
              <p className="mt-2 font-sans text-[13px] text-ink-2">{s.v}</p>
              <p className="mt-3 text-[12px] text-ink-3">{s.note}</p>
            </Box>
            {i < steps.length - 1 && (
              <span aria-hidden="true" className="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 bg-paper-2 px-0.5 text-[12px] text-ink-3 @xl:block">
                →
              </span>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[13px] leading-snug text-ink-2">
        Each arrow is one-way: easy forwards, no known practical way back. To spend, the private key signs; anyone can check
        the signature against the public key.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* backup-map                                                          */
/* ------------------------------------------------------------------ */

export function BackupMap() {
  const cases = [
    { lost: "The phone or device", have: "Seed phrase", out: "Restore. Everything comes back.", ok: true },
    { lost: "The seed phrase", have: "Working device", out: "Move the bitcoin to a new wallet now, and back it up.", ok: true },
    { lost: "Both", have: "Nothing", out: "Nobody can recover the bitcoin.", ok: false },
    { lost: "Control of the words", have: "Someone else saw them", out: "Treat it as stolen: move everything first.", ok: false },
  ];
  return (
    <ul className="grid gap-2 @xl:grid-cols-2">
      {cases.map((c) => (
        <li key={c.lost} className={`border-[0.5px] bg-paper p-4 ${c.ok ? "border-rule" : "border-accent"}`}>
          <div className="flex items-baseline justify-between gap-3">
            <Tag accent={!c.ok}>Lost: {c.lost}</Tag>
          </div>
          <p className="mt-2 text-[12px] text-ink-3">Still have: {c.have}</p>
          <p className={`mt-2 text-[14px] font-medium leading-snug ${c.ok ? "" : "text-accent"}`}>{c.out}</p>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* hw-signing                                                          */
/* ------------------------------------------------------------------ */

export function HwSigning() {
  return (
    <div className="grid gap-2 @xl:grid-cols-[1fr_auto_1fr] @xl:items-stretch">
      <Box>
        <Tag>Computer or phone</Tag>
        <ol className="mt-3 space-y-1.5 text-[13px] leading-snug text-ink-2">
          <li>1. Builds the payment</li>
          <li>4. Broadcasts it with the signature</li>
        </ol>
        <p className="mt-4 text-[12px] text-ink-3">Online. Could have malware. Never sees a key.</p>
      </Box>
      <div aria-hidden="true" className="flex flex-row items-center justify-center gap-3 py-1 font-sans text-[11px] text-ink-3 @xl:flex-col @xl:px-2">
        <span>unsigned →</span>
        <span>← signature</span>
      </div>
      <Box accent>
        <Tag accent>Hardware wallet</Tag>
        <ol className="mt-3 space-y-1.5 text-[13px] leading-snug" start={2}>
          <li>2. Shows the address and amount on its own screen</li>
          <li>3. Signs after you press its button</li>
        </ol>
        <p className="mt-4 text-[12px] text-ink-3">Offline keys. Its screen is the one to trust.</p>
      </Box>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* price-drivers                                                       */
/* ------------------------------------------------------------------ */

export function PriceDrivers() {
  const forces = ["News", "Regulation", "Adoption", "The wider economy", "Expectations", "Leverage"];
  return (
    <div className="grid gap-5 @xl:grid-cols-[16rem_1fr] @xl:items-center">
      <svg viewBox="0 0 200 150" className="w-full max-w-[16rem] text-ink" role="img" aria-label="Supply is a fixed vertical line; demand shifts left and right, so the price moves up and down.">
        <line x1="20" y1="10" x2="20" y2="135" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line x1="20" y1="135" x2="195" y2="135" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <line x1="105" y1="15" x2="105" y2="135" stroke="currentColor" strokeWidth="1.5" />
        <text x="110" y="24" fontSize="9" fill="currentColor">supply (fixed)</text>
        <path d="M35 30 L170 120" stroke="var(--accent)" strokeWidth="1.25" fill="none" opacity="0.35" strokeDasharray="3 3" />
        <path d="M55 20 L190 110" stroke="var(--accent)" strokeWidth="1.5" fill="none" />
        <circle cx="105" cy="53" r="3" fill="var(--accent)" />
        <circle cx="105" cy="77" r="2.5" fill="var(--accent)" opacity="0.4" />
        <text x="24" y="148" fontSize="8" fill="currentColor" opacity="0.6">quantity</text>
        <text x="0" y="12" fontSize="8" fill="currentColor" opacity="0.6">price</text>
        <text x="150" y="104" fontSize="9" fill="var(--accent)">demand</text>
      </svg>
      <div>
        <p className="text-[14px] leading-relaxed text-ink-2">
          When demand shifts, a fixed supply can't stretch to meet it, so the whole shift lands on the price.
        </p>
        <Tag>What moves demand</Tag>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {forces.map((f) => (
            <li key={f} className="border-[0.5px] border-rule bg-paper px-2.5 py-1.5 text-[12px]">{f}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* coin-compare                                                        */
/* ------------------------------------------------------------------ */

export function CoinCompare() {
  const rows = [
    { q: "Launch", btc: "2009, no coins set aside for founders", others: "Often with allocations for founders or investors" },
    { q: "Supply", btc: "Fixed schedule, capped at 21 million", others: "Varies: some capped, some not, some adjustable" },
    { q: "Consensus", btc: "Proof of work", others: "Often proof of stake" },
    { q: "Who leads", btc: "No company or foundation", others: "Often a company or foundation" },
  ];
  return (
    <div className="overflow-hidden border-[0.5px] border-rule">
      <div className="grid grid-cols-[6rem_1fr_1fr] bg-paper-2 text-[13px] @xl:grid-cols-[8rem_1fr_1fr]">
        <span className="p-3" />
        <span className="meta p-3 text-accent">Bitcoin</span>
        <span className="meta p-3 text-ink-3">Many others</span>
      </div>
      <dl className="divide-y-[0.5px] divide-rule border-t-[0.5px] border-rule bg-paper">
        {rows.map((r) => (
          <div key={r.q} className="grid grid-cols-[6rem_1fr_1fr] text-[13px] leading-snug @xl:grid-cols-[8rem_1fr_1fr]">
            <dt className="p-3 font-medium">{r.q}</dt>
            <dd className="p-3">{r.btc}</dd>
            <dd className="p-3 text-ink-2">{r.others}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
