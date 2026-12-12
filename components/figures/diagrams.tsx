import { IconArrowDown, IconArrowLeft, IconArrowRight, IconRefresh } from "@/components/icons";
/**
 * Explanatory diagrams. Built from HTML where they contain text, so they reflow
 * on small screens; SVG only where geometry carries the meaning.
 * Every value shown is either protocol fact or explicitly labelled as an example.
 */
import { Tag } from "./Frame";

/* ------------------------------------------------------------------ */
export function BitcoinOverview() {
  const items = [
    { k: "Ledger", t: "One shared history", d: "Every transaction, in order, readable by anyone.", glyph: "▤" },
    { k: "Consensus", t: "Proof of work", d: "Writing the next page costs real energy, so rewriting old pages is impractical.", glyph: "#" },
    { k: "Network", t: "Independent nodes", d: "Thousands of computers check every rule for themselves.", glyph: "◎" },
  ];
  return (
    <div className="grid gap-[0.5px] bg-rule @xl:grid-cols-3">
      {items.map((it, i) => (
        <div key={it.k} className="relative bg-paper-2 p-5 @xl:p-6">
          <div className="flex items-baseline justify-between">
            <Tag>{it.k}</Tag>
            <span aria-hidden="true" className="font-sans tabular-nums text-2xl text-ink-3">{it.glyph}</span>
          </div>
          <p className="mt-10 text-xl font-semibold tracking-[-0.02em]">{it.t}</p>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{it.d}</p>
          {i < 2 && (
            <span aria-hidden="true" className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 place-items-center bg-accent text-[13px] text-on-accent @xl:grid">
              +
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function SatsScale() {
  const rows = [
    { btc: "1", sats: "100,000,000", note: "one bitcoin" },
    { btc: "0.1", sats: "10,000,000", note: "" },
    { btc: "0.01", sats: "1,000,000", note: "sometimes called a “bit-cent”" },
    { btc: "0.001", sats: "100,000", note: "" },
    { btc: "0.0001", sats: "10,000", note: "" },
    { btc: "0.00001", sats: "1,000", note: "" },
    { btc: "0.000001", sats: "100", note: "" },
    { btc: "0.0000001", sats: "10", note: "" },
    { btc: "0.00000001", sats: "1", note: "one satoshi: the smallest on-chain unit" },
  ];
  // Three columns: amount in BTC | bar (flexible) | amount in sats (right-aligned).
  // The bar lives in its own track, so it can never push the number out of the frame.
  const cols = "grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)_auto] items-center gap-x-3 @xl:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto] @xl:gap-x-5";
  return (
    <div>
      <div className={`${cols} border-b-[0.5px] border-rule pb-2`}>
        <Tag>BTC</Tag>
        <span aria-hidden="true" />
        <span className="text-right"><Tag>Satoshis</Tag></span>
      </div>
      <ol>
        {rows.map((r, i) => (
          <li key={r.btc} className={`${cols} py-1.5`}>
            <span className="min-w-0 truncate font-sans tabular-nums text-[13px] @xl:text-[15px]">{r.btc}</span>
            <span className="min-w-0" aria-hidden="true">
              <span
                className={`block h-2 ${i === rows.length - 1 ? "bg-accent" : "bg-ink"}`}
                style={{ width: `${Math.max(2, (8 - i) * 12.5)}%` }}
              />
            </span>
            <span className="text-right font-sans tabular-nums text-[13px] tabular-nums @xl:text-[15px]">{r.sats}</span>
            {r.note && <span className="col-span-2 col-start-2 text-[12px] text-ink-3">{r.note}</span>}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[13px] text-ink-3">Each step down is a factor of ten. Bar length shows the number of digits, not the amount.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function NodeNetwork() {
  // Deterministic layout of 14 peers; one transaction propagating from node A.
  const nodes: [number, number][] = [
    [60, 80], [170, 40], [280, 90], [390, 50], [500, 110], [120, 190], [240, 200],
    [360, 180], [470, 230], [70, 300], [190, 310], [320, 290], [440, 330], [540, 280],
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 2], [6, 7], [7, 3], [7, 8], [8, 4],
    [5, 9], [9, 10], [10, 6], [10, 11], [11, 7], [11, 12], [12, 8], [12, 13], [13, 4], [1, 6], [8, 13],
  ];
  const hops = [0, 1, 2, 1, 2, 1, 2, 2, 3, 2, 3, 3, 4, 3]; // BFS distance from node 0 (approx.)
  return (
    <svg viewBox="0 0 600 370" className="mx-auto h-auto w-full max-w-3xl" role="img" aria-labelledby="nn-t">
      <title id="nn-t">A transaction spreads from one node to its peers, which check it and pass it on.</title>
      {edges.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke="var(--rule)" strokeWidth="1.5" />
      ))}
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={i === 0 ? 13 : 9} fill={i === 0 ? "var(--accent)" : "var(--paper)"} stroke="var(--ink)" strokeWidth="1.5" />
          <text x={x} y={y - 18} textAnchor="middle" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">
            {i === 0 ? "you" : `+${hops[i]}`}
          </text>
        </g>
      ))}
      <text x="300" y="362" textAnchor="middle" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">
        numbers show hops away from the sender
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
export function MiningLoop() {
  const steps = [
    { t: "Collect", d: "Pick waiting transactions, mostly by fee rate." },
    { t: "Assemble", d: "Build an 80-byte header: previous hash, Merkle root, time, target, nonce." },
    { t: "Hash", d: "SHA-256 the header twice." },
    { t: "Compare", d: "Is the hash below the target? Almost always: no. Change the nonce and go back." },
    { t: "Broadcast", d: "Yes: send the block to peers. Nodes verify it, and the race restarts." },
  ];
  return (
    <ol className="grid gap-[0.5px] bg-rule @xl:grid-cols-5">
      {steps.map((s, i) => (
        <li key={s.t} className={`relative p-4 ${i === 3 ? "bg-paper" : "bg-paper-2"}`}>
          <span className="meta text-ink-3">{String(i + 1)}</span>
          <p className={`mt-6 text-lg font-semibold tracking-[-0.02em] ${i === 3 ? "text-accent" : ""}`}>{s.t}</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{s.d}</p>
          {i === 3 && (
            <p className="meta mt-3 flex items-center gap-1.5 text-accent"><IconRefresh /> repeat, billions of times per second</p>
          )}
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
export function HashrateScale() {
  const units = [
    { u: "H/s", p: "10⁰", note: "" },
    { u: "kH/s", p: "10³", note: "" },
    { u: "MH/s", p: "10⁶", note: "a laptop processor, roughly" },
    { u: "GH/s", p: "10⁹", note: "" },
    { u: "TH/s", p: "10¹²", note: "a modern mining machine: hundreds of TH/s" },
    { u: "PH/s", p: "10¹⁵", note: "" },
    { u: "EH/s", p: "10¹⁸", note: "the whole Bitcoin network" },
  ];
  return (
    <div>
      <ol className="grid grid-cols-7 gap-[0.5px] bg-rule">
        {units.map((x, i) => (
          <li key={x.u} className={`flex min-h-36 flex-col justify-end p-2 @xl:p-3 ${i === 6 ? "bg-ink text-paper" : "bg-paper-2"}`}>
            <span
              aria-hidden="true"
              className={`mb-auto block w-full ${i === 6 ? "bg-accent" : "bg-ink"}`}
              style={{ height: `${4 + i * 9}px` }}
            />
            <span className="font-sans tabular-nums text-[11px] opacity-70 @xl:text-[12px]">{x.p}</span>
            <span className="text-[13px] font-semibold @xl:text-[15px]">{x.u}</span>
          </li>
        ))}
      </ol>
      <ul className="mt-4 grid gap-2 @xl:grid-cols-3">
        {units.filter((u) => u.note).map((u) => (
          <li key={u.u} className="text-[13px] text-ink-2">
            <span className="font-sans tabular-nums text-ink">{u.u}</span> · {u.note}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function DifficultyEpochs() {
  // Illustrative: hash rate wanders; difficulty steps to follow it at each 2,016-block boundary.
  const hash = [40, 46, 52, 55, 63, 70, 66, 58, 61, 72, 80, 84];
  const W = 600, H = 260, pad = 36;
  const x = (i: number) => pad + (i / (hash.length)) * (W - pad * 2);
  const y = (v: number) => H - pad - (v / 100) * (H - pad * 2);
  // difficulty for epoch i = hash rate observed in epoch i-1
  const diff = hash.map((_, i) => (i === 0 ? 38 : hash[i - 1]));
  const hashPath = hash.map((v, i) => `${i === 0 ? "M" : "L"}${x(i + 0.5)},${y(v)}`).join(" ");
  const stepPath = diff.map((v, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(v)} L${x(i + 1)},${y(v)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-3xl" role="img" aria-labelledby="de-t">
      <title id="de-t">Illustrative chart: hash rate varies continuously while difficulty changes in steps every 2,016 blocks, catching up with it.</title>
      {hash.map((_, i) => (
        <line key={i} x1={x(i)} x2={x(i)} y1={pad - 8} y2={H - pad} stroke="var(--rule)" strokeDasharray="2 4" />
      ))}
      <line x1={pad} x2={W - pad} y1={H - pad} y2={H - pad} stroke="var(--ink)" />
      <path d={stepPath} fill="none" stroke="var(--ink)" strokeWidth="2.5" />
      <path d={hashPath} fill="none" stroke="var(--accent)" strokeWidth="2" />
      {hash.map((v, i) => (
        <circle key={i} cx={x(i + 0.5)} cy={y(v)} r="3" fill="var(--accent)" />
      ))}
      <text x={pad} y={H - 12} className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">each column = 2,016 blocks ≈ 2 weeks</text>
      <g className="font-sans tabular-nums" fontSize="11">
        <rect x={W - 210} y={10} width="10" height="3" fill="var(--ink)" />
        <text x={W - 194} y={15} fill="var(--ink-2)">difficulty</text>
        <rect x={W - 110} y={10} width="10" height="3" fill="var(--accent)" />
        <text x={W - 94} y={15} fill="var(--ink-2)">hash rate</text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
export function PoolShares() {
  const miners = ["A", "B", "C", "D", "E", "F"];
  const shares = [9, 4, 6, 2, 7, 3];
  const total = shares.reduce((a, b) => a + b, 0);
  return (
    <div className="grid gap-6 @2xl:grid-cols-[1fr_auto_1fr] @2xl:items-center">
      <ul className="space-y-1.5">
        {miners.map((m, i) => (
          <li key={m} className="flex items-center gap-3">
            <span className="w-16 font-sans tabular-nums text-[12px] text-ink-3">miner {m}</span>
            <span className="flex flex-1 flex-wrap gap-[3px]" role="img" aria-label={`${shares[i]} shares`}>
              {Array.from({ length: shares[i] }).map((_, j) => (
                <span key={j} className="h-2.5 w-2.5 bg-ink" />
              ))}
            </span>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="hidden text-2xl text-ink-3 @2xl:block"><IconArrowRight /></div>
      <div className="border-[0.5px] border-rule p-4">
        <Tag>Pool finds a block</Tag>
        <p className="mt-3 text-[15px] leading-snug">
          The reward is split by shares. Miner A submitted {shares[0]} of {total} shares, so it gets{" "}
          <span className="font-sans tabular-nums text-accent">{Math.round((shares[0] / total) * 100)}%</span>, minus the pool fee.
        </p>
        <p className="mt-3 text-[12px] text-ink-3">Example numbers. A share is a hash that meets the pool's easier target.</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function ChainOfBlocks() {
  const blocks = [
    { h: "839,998", prev: "…a1f3", self: "…7c02", tx: "3,812" },
    { h: "839,999", prev: "…7c02", self: "…e4b9", tx: "2,407" },
    { h: "840,000", prev: "…e4b9", self: "…0d55", tx: "3,050" },
  ];
  return (
    <div>
      <ol className="grid gap-3 @2xl:grid-cols-3 @2xl:gap-0">
        {blocks.map((b, i) => (
          <li key={b.h} className="relative @2xl:pr-8">
            <div className="border-[0.5px] border-rule bg-paper">
              <div className="flex items-baseline justify-between border-b-[0.5px] border-rule px-3 py-2">
                <span className="font-sans tabular-nums text-[12px]">block {b.h}</span>
                <Tag>header</Tag>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 px-3 py-3 font-sans tabular-nums text-[12px]">
                <dt className="text-ink-3">prev</dt>
                <dd className={i > 0 ? "text-accent" : ""}>{b.prev}</dd>
                <dt className="text-ink-3">merkle</dt>
                <dd>summary of {b.tx} txs</dd>
                <dt className="text-ink-3">nonce</dt>
                <dd>found by work</dd>
              </dl>
              <div className="border-t-[0.5px] border-rule px-3 py-2 font-sans tabular-nums text-[12px]">
                <span className="text-ink-3">hash </span>
                <span className={i < 2 ? "text-accent" : ""}>{b.self}</span>
              </div>
            </div>
            {i < 2 && (
              <IconArrowLeft className="absolute right-0 top-1/2 hidden w-8 -translate-y-1/2 text-center font-sans tabular-nums text-accent @2xl:block" />
            )}
            {i < 2 && (
              <IconArrowDown className="block py-1 text-center font-sans tabular-nums text-accent @2xl:hidden" />
            )}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[13px] text-ink-2">
        Each block's <span className="font-sans tabular-nums text-accent">prev</span> field is the previous block's hash. Change anything in block 839,998 and both later links break. Hashes are shortened, and transaction counts are examples.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function UtxoFlow() {
  return (
    <div className="grid items-stretch gap-4 @2xl:grid-cols-[1fr_auto_1.3fr_auto_1fr]">
      <div className="space-y-2">
        <Tag>Inputs: coins you own</Tag>
        <Coin amount="0.300" label="UTXO from March" />
        <Coin amount="0.500" label="UTXO from June" />
      </div>
      <Arrow />
      <div className="flex flex-col justify-center border-[0.5px] border-rule bg-paper p-4">
        <Tag>Transaction</Tag>
        <p className="mt-2 font-sans tabular-nums text-[13px] leading-relaxed">
          in&nbsp;&nbsp;0.800<br />
          out 0.799<br />
          <span className="text-accent">fee 0.001</span>
        </p>
        <p className="mt-2 text-[12px] text-ink-3">The fee is whatever isn't assigned to an output.</p>
      </div>
      <Arrow />
      <div className="space-y-2">
        <Tag>Outputs: new coins</Tag>
        <Coin amount="0.600" label="to the recipient" />
        <Coin amount="0.199" label="change, back to you" muted />
      </div>
    </div>
  );
}
function Coin({ amount, label, muted }: { amount: string; label: string; muted?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 border-[0.5px] px-3 py-2.5 ${muted ? "border-dashed border-rule" : "border-rule"}`}>
      <span className="font-sans tabular-nums text-[15px] font-medium">{amount} <span className="text-ink-3">BTC</span></span>
      <span className="text-right text-[12px] text-ink-3">{label}</span>
    </div>
  );
}
function Arrow() {
  return (
    <div aria-hidden="true" className="grid place-items-center font-sans tabular-nums text-ink-3">
      <IconArrowRight className="hidden @2xl:inline-block" />
      <IconArrowDown className="@2xl:hidden" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function TxAnatomy() {
  const parts = [
    { k: "version", v: "02000000", d: "Which rules this transaction follows." },
    { k: "inputs", v: "prev txid : index", d: "Each points to an existing UTXO, plus proof of the right to spend it.", hot: true },
    { k: "witness", v: "signature + key", d: "Since SegWit, signatures live in a separate witness section." },
    { k: "outputs", v: "amount + lock", d: "New UTXOs: how many sats, and the condition to spend them.", hot: true },
    { k: "locktime", v: "00000000", d: "Optionally, the earliest block or time this can be confirmed." },
  ];
  return (
    <ol className="divide-y-[0.5px] divide-rule border-y-[0.5px] border-rule">
      {parts.map((p) => (
        <li key={p.k} className="grid gap-1 py-3 @xl:grid-cols-[8rem_12rem_1fr] @xl:gap-4">
          <span className={`font-sans tabular-nums text-[13px] ${p.hot ? "text-accent" : ""}`}>{p.k}</span>
          <span className="font-sans tabular-nums text-[13px] text-ink-3">{p.v}</span>
          <span className="text-[14px] text-ink-2">{p.d}</span>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
export function PrivacySpectrum() {
  const stops = [
    { t: "Physical cash", d: "No ledger at all. Hand-to-hand payments leave no record." },
    { t: "Bitcoin", d: "No names on the ledger, but every payment is public and permanent.", here: true },
    { t: "Bank transfer", d: "Private from the public, fully visible to banks and authorities." },
  ];
  return (
    <div>
      <div className="relative h-10">
        <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-ink" />
        <div className="relative flex h-full justify-between">
          {stops.map((s) => (
            <span key={s.t} aria-hidden="true" className={`mt-[14px] h-3 w-3 ${s.here ? "bg-accent outline outline-4 outline-accent-soft" : "bg-ink"}`} />
          ))}
        </div>
      </div>
      <div className="mt-2 flex justify-between gap-4">
        <Tag>Anonymous</Tag>
        <Tag accent>Pseudonymous</Tag>
        <Tag>Identified</Tag>
      </div>
      <ul className="mt-6 grid gap-4 @xl:grid-cols-3">
        {stops.map((s) => (
          <li key={s.t} className={s.here ? "border-l-2 border-accent pl-3" : "border-l-[0.5px] border-rule pl-3"}>
            <p className="font-semibold">{s.t}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{s.d}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function CoinjoinMix() {
  const ins = [0.13, 0.41, 0.1, 0.27, 0.18];
  const W = 600, H = 300;
  const yIn = (i: number) => 40 + i * 52;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-3xl" role="img" aria-labelledby="cj-t">
      <title id="cj-t">Five people put in different amounts. The transaction pays out five identical 0.1 BTC outputs, so any input could match any output.</title>
      {ins.map((_, i) =>
        ins.map((__, j) => (
          <line key={`${i}-${j}`} x1={150} y1={yIn(i)} x2={450} y2={yIn(j)} stroke="var(--ink)" strokeOpacity={0.14} />
        )),
      )}
      <rect x={270} y={20} width={60} height={250} fill="var(--paper)" stroke="var(--ink)" />
      <text x={300} y={150} textAnchor="middle" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)" transform="rotate(-90 300 150)">one transaction</text>
      {ins.map((v, i) => (
        <g key={i}>
          <rect x={30} y={yIn(i) - 14} width={120} height={28} fill="var(--paper)" stroke="var(--ink)" />
          <text x={42} y={yIn(i) + 4} className="font-sans tabular-nums" fontSize="13" fill="var(--ink)">{v.toFixed(2)}</text>
          <text x={140} y={yIn(i) + 4} textAnchor="end" className="font-sans tabular-nums" fontSize="10" fill="var(--ink-3)">{String.fromCharCode(65 + i)}</text>
        </g>
      ))}
      {ins.map((_, j) => (
        <g key={j}>
          <rect x={450} y={yIn(j) - 14} width={120} height={28} fill="var(--accent)" />
          <text x={462} y={yIn(j) + 4} className="font-sans tabular-nums" fontSize="13" fill="var(--on-accent)">0.10</text>
          <text x={560} y={yIn(j) + 4} textAnchor="end" className="font-sans tabular-nums" fontSize="10" fill="var(--on-accent)">?</text>
        </g>
      ))}
      <text x={30} y={H - 6} className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">inputs (BTC) · change outputs not shown</text>
      <text x={570} y={H - 6} textAnchor="end" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">equal outputs</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
export function CommonInput() {
  return (
    <div className="grid gap-4 @2xl:grid-cols-[1fr_auto_1fr]">
      <div className="space-y-2">
        <Tag>Spent together</Tag>
        {["bc1q…8f2k", "bc1q…x7wa", "bc1q…m3d0"].map((a) => (
          <div key={a} className="border-[0.5px] border-accent bg-accent-soft/50 px-3 py-2 font-sans tabular-nums text-[13px]">{a}</div>
        ))}
        <p className="flex items-center gap-1.5 text-[12px] text-accent"><IconArrowRight /> probably the same owner</p>
      </div>
      <div aria-hidden="true" className="grid place-items-center font-sans tabular-nums text-ink-3">
        <IconArrowRight className="hidden @2xl:inline-block" />
        <IconArrowDown className="@2xl:hidden" />
      </div>
      <div className="space-y-2">
        <Tag>Outputs</Tag>
        <div className="flex justify-between border-[0.5px] border-rule px-3 py-2 font-sans tabular-nums text-[13px]"><span>0.0500 0000</span><span className="text-ink-3">round: payment?</span></div>
        <div className="flex justify-between border-[0.5px] border-dashed border-rule px-3 py-2 font-sans tabular-nums text-[13px]"><span>0.0318 4127</span><span className="text-ink-3">odd: change?</span></div>
        <p className="text-[12px] text-ink-3">Example addresses and amounts.</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function LnRoute() {
  const hops = ["Alice", "Bob", "Carol", "Dave"];
  return (
    <div>
      <ol className="flex flex-col gap-0 @2xl:flex-row @2xl:items-center">
        {hops.map((h, i) => (
          <li key={h} className="flex flex-col @2xl:flex-1 @2xl:flex-row @2xl:items-center">
            <div className={`flex items-center justify-between gap-3 border-[0.5px] px-4 py-3 @2xl:block @2xl:min-w-28 ${i === 0 || i === 3 ? "border-rule bg-ink text-paper" : "border-rule bg-paper"}`}>
              <p className="font-semibold">{h}</p>
              <p className={`meta ${i === 0 || i === 3 ? "text-paper/70" : "text-ink-3"}`}>
                {i === 0 ? "pays" : i === 3 ? "gets paid" : "routes, earns a small fee"}
              </p>
            </div>
            {i < hops.length - 1 && (
              <div className="flex items-center gap-2 py-2 pl-4 @2xl:flex-1 @2xl:flex-col @2xl:py-0 @2xl:pl-0" aria-hidden="true">
                <span className="h-6 w-px bg-accent @2xl:h-px @2xl:w-full" />
                <span className="meta whitespace-nowrap text-accent">channel</span>
              </div>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-5 max-w-[60ch] text-[13px] leading-relaxed text-ink-2">
        Every hop is locked to the same payment hash. When Dave reveals the secret to claim his payment, it passes back along the route, and every hop settles. No hop can keep the money midway.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function InvoiceAnatomy() {
  const parts = [
    { s: "lnbc", d: "Lightning, Bitcoin mainnet" },
    { s: "2500u", d: "amount: 2,500 micro-BTC = 250,000 sats" },
    { s: "1", d: "separator" },
    { s: "pvjluez", d: "timestamp" },
    { s: "pp5qqq…", d: "tagged fields: payment hash, description, expiry, routing hints", hot: true },
    { s: "…sig", d: "recipient node's signature" },
  ];
  return (
    <div>
      <p className="overflow-x-auto whitespace-nowrap border-[0.5px] border-rule bg-paper px-4 py-3 font-sans tabular-nums text-[14px] @xl:text-[16px]" tabIndex={0} aria-label="Example invoice string">
        {parts.map((p, i) => (
          <span key={i} className={p.hot ? "text-accent" : i % 2 ? "text-ink-2" : "text-ink"}>{p.s}</span>
        ))}
      </p>
      <dl className="mt-4 grid gap-x-6 gap-y-2 @xl:grid-cols-2">
        {parts.map((p) => (
          <div key={p.s} className="flex gap-3 text-[13px]">
            <dt className={`w-20 shrink-0 font-sans tabular-nums ${p.hot ? "text-accent" : ""}`}>{p.s}</dt>
            <dd className="text-ink-2">{p.d}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-[12px] text-ink-3">Shortened example based on the format in BOLT 11. Real invoices are a few hundred characters long.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function PizzaLedger() {
  return (
    <div className="mx-auto max-w-md border-[0.5px] border-rule bg-paper font-sans tabular-nums text-[13px]">
      <div className="flex justify-between border-b-[0.5px] border-rule px-4 py-2">
        <span>RECEIPT</span>
        <span>22 MAY 2010</span>
      </div>
      <dl className="space-y-2 px-4 py-4">
        <div className="flex justify-between"><dt>Pizza, large</dt><dd>×1</dd></div>
        <div className="flex justify-between"><dt>Pizza, large</dt><dd>×1</dd></div>
        <div className="flex justify-between border-t-[0.5px] border-dashed border-rule pt-2 text-ink-3"><dt>approx. value then</dt><dd>~$40</dd></div>
      </dl>
      <div className="flex items-baseline justify-between border-t-[0.5px] border-rule px-4 py-3">
        <span>PAID</span>
        <span className="text-xl font-semibold text-accent">10,000 BTC</span>
      </div>
      <p className="border-t-[0.5px] border-rule px-4 py-2 text-[11px] text-ink-3">= 1,000,000,000,000 sats · settled on-chain</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/** The whitepaper's title page, and what the name on it does and doesn't tell us. */
export function WhitepaperPage() {
  const known = [
    { k: "Name", v: "Satoshi Nakamoto" },
    { k: "Photo", v: "None ever published" },
    { k: "Proof of identity", v: "Never proven with Satoshi's keys" },
  ];
  return (
    <div className="mx-auto max-w-lg">
      <div className="relative overflow-hidden border-[0.5px] border-rule bg-paper px-6 pb-0 pt-8 @xl:px-10 @xl:pt-10">
        <p className="text-balance text-center text-[17px] font-semibold leading-snug tracking-[-0.01em] @xl:text-[19px]">
          Bitcoin: A Peer-to-Peer Electronic Cash System
        </p>
        <p className="mt-3 text-center text-[14px]">
          <span className="border-b border-accent pb-0.5">Satoshi Nakamoto</span>
        </p>
        <p className="mt-1 text-center font-sans tabular-nums text-[12px] text-ink-3">www.bitcoin.org</p>
        <p className="mt-6 text-[13px] leading-relaxed text-ink-2">
          <span className="font-semibold text-ink">Abstract.</span> A purely peer-to-peer version of electronic cash
          would allow online payments to be sent directly from one party to another without going through a
          financial institution.
        </p>
        {/* The rest of the page, suggested rather than set, fading out. */}
        <div aria-hidden="true" className="mt-3 space-y-2 pb-8 [mask-image:linear-gradient(to_bottom,black,transparent)]">
          {[100, 96, 100, 88, 100, 72].map((w, i) => (
            <span key={i} className="block h-[7px] bg-rule" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
      <dl className="grid gap-[0.5px] border-x-[0.5px] border-b-[0.5px] border-rule bg-rule @xl:grid-cols-3">
        {known.map((x) => (
          <div key={x.k} className="bg-paper-2 px-4 py-3">
            <dt><Tag>{x.k}</Tag></dt>
            <dd className="mt-1 text-[14px] font-medium leading-snug">{x.v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 font-sans tabular-nums text-[12px] text-ink-3">Posted 31 Oct 2008 · 9 pages</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/** What a US banknote promised, then and now. The wording is as printed on each note. */
export function NotePromise() {
  const notes = [
    {
      when: "1922",
      kind: "Gold certificate",
      before: "This certifies that there have been deposited in the Treasury of the United States of America ",
      promise: "ten dollars in gold coin payable to the bearer on demand",
      after: ".",
      backed: "Gold held by the Treasury",
    },
    {
      when: "Today",
      kind: "Federal Reserve note",
      before: "This note is ",
      promise: "legal tender for all debts, public and private",
      after: ".",
      backed: "The law, and the central bank that manages it",
    },
  ];
  return (
    <div className="grid gap-4 @2xl:grid-cols-2">
      {notes.map((n) => (
        <div key={n.when} className="flex flex-col">
          <div className="relative flex-1 border-[0.5px] border-rule bg-paper p-2">
            <div className="flex h-full flex-col border-[0.5px] border-dashed border-rule px-4 py-4">
              <div className="flex items-baseline justify-between">
                <Tag>{n.kind}</Tag>
                <span className="font-sans tabular-nums text-[12px] text-ink-3">{n.when}</span>
              </div>
              <p className="mt-5 text-[12px] uppercase leading-relaxed tracking-[0.06em] text-ink-2">
                {n.before}
                <span className="text-ink [box-shadow:inset_0_-0.45em_0_color-mix(in_oklab,var(--accent)_22%,transparent)]">{n.promise}</span>
                {n.after}
              </p>
              <div className="mt-auto flex items-end justify-between pt-6">
                <span aria-hidden="true" className="display text-[2.25rem] leading-none">10</span>
                <span aria-hidden="true" className="display text-[2.25rem] leading-none">10</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-[13px] leading-snug text-ink-2">
            <span className="text-ink-3">Backed by </span>
            <span className="text-ink">{n.backed}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/**
 * Who can make more of each money, and how fast. Bitcoin's rate is protocol fact:
 * 3.125 BTC a block, about 52,560 blocks a year, on a supply near 20 million.
 * Gold's is mine output over the above-ground stock, about 3,660 t over 216,000 t in 2024.
 */
export function SupplyGrowth() {
  const MAX = 2; // per cent a year at full width
  const rows = [
    { name: "Gold", who: "Anyone with a mine, slowly and at great cost", rate: 1.7, label: "about 1.7% a year" },
    { name: "Bitcoin", who: "Nobody: the schedule is fixed in the protocol", rate: 0.8, label: "about 0.8% a year", next: 0.4, nextLabel: "0.4% after 2028, zero by about 2140" },
    { name: "Fiat", who: "The central bank, by decision", rate: null, label: "no fixed limit" },
  ];
  return (
    <div>
      <Tag>New supply each year</Tag>
      <ul className="mt-3 divide-y-[0.5px] divide-rule border-y-[0.5px] border-rule">
        {rows.map((r) => (
          <li key={r.name} className="py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="text-[17px] font-semibold tracking-[-0.01em]">{r.name}</p>
              <p className={`font-sans tabular-nums text-[13px] ${r.name === "Bitcoin" ? "text-accent" : "text-ink-2"}`}>{r.label}</p>
            </div>
            <p className="mt-1 text-[13px] text-ink-2">{r.who}</p>
            <div aria-hidden="true" className="relative mt-3 h-3 bg-paper-3/60">
              {/* Gridlines at 1% and 2%. */}
              <span className="absolute inset-y-0 left-1/2 w-[0.5px] bg-rule" />
              {r.rate === null ? (
                <span className="absolute inset-y-[3px] left-0 right-0 border-y-[0.5px] border-dashed border-ink-3" />
              ) : (
                <>
                  {/* Bitcoin: solid to where it falls in 2028, lighter for the part that halves away. */}
                  <span
                    className={`absolute inset-y-0 left-0 ${r.name === "Bitcoin" ? "bg-accent/45" : "bg-ink"}`}
                    style={{ width: `${(r.rate / MAX) * 100}%` }}
                  />
                  {r.next !== undefined && (
                    <span className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${(r.next / MAX) * 100}%` }} />
                  )}
                </>
              )}
            </div>
            {r.nextLabel && <p className="mt-2 font-sans tabular-nums text-[12px] text-ink-3">{r.nextLabel}</p>}
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="mt-2 flex justify-between font-sans tabular-nums text-[11px] text-ink-3">
        <span>0</span>
        <span>1%</span>
        <span>2% a year</span>
      </div>
    </div>
  );
}
