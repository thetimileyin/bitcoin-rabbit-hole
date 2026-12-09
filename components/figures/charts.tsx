/**
 * Charts computed from real rules (supply schedule) or plain arithmetic
 * (compounding inflation). No hand-drawn curves.
 */

/* ----------------------------- Supply curve ----------------------------- */

const HALVING_INTERVAL = 210_000;
const INITIAL_SUBSIDY_SATS = 5_000_000_000n;

/** Supply (BTC) after each halving epoch, computed exactly in satoshis. */
function supplyByEpoch(epochs: number): number[] {
  const out: number[] = [0];
  let total = 0n;
  for (let i = 0; i < epochs; i++) {
    total += (INITIAL_SUBSIDY_SATS >> BigInt(i)) * BigInt(HALVING_INTERVAL);
    out.push(Number(total) / 1e8);
  }
  return out;
}

const HALVING_YEARS = ["2009", "2012", "2016", "2020", "2024", "~2028", "~2032", "~2036", "~2040"];

export function SupplyCurve() {
  const epochs = 8;
  const s = supplyByEpoch(epochs);
  const W = 640, H = 300, L = 56, R = 16, T = 24, B = 44;
  const x = (i: number) => L + (i / epochs) * (W - L - R);
  const y = (v: number) => T + (1 - v / 21_000_000) * (H - T - B);
  const line = s.map((v, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(v)}`).join(" ");
  const area = `${line} L${x(epochs)},${y(0)} L${x(0)},${y(0)} Z`;
  const todayIdx = 4; // since April 2024 halving
  const final = supplyByEpoch(64).at(-1)!;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-3xl" role="img" aria-labelledby="sc-t sc-d">
        <title id="sc-t">Total bitcoin supply by halving epoch</title>
        <desc id="sc-d">
          Supply reaches 10.5 million by 2012, 15.75 million by 2016, 18.375 million by 2020 and 19.6875 million by 2024, approaching 21 million.
        </desc>
        {[0, 5, 10, 15, 21].map((m) => (
          <g key={m}>
            <line x1={L} x2={W - R} y1={y(m * 1e6)} y2={y(m * 1e6)} stroke="var(--rule)" strokeDasharray={m === 21 ? "0" : "2 4"} />
            <text x={L - 8} y={y(m * 1e6) + 4} textAnchor="end" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">{m}M</text>
          </g>
        ))}
        <path d={area} fill="var(--ink)" fillOpacity="0.06" />
        <path d={line} fill="none" stroke="var(--ink)" strokeWidth="2" />
        {s.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r={i === todayIdx ? 5 : 3} fill={i === todayIdx ? "var(--accent)" : "var(--ink)"} />
            <text x={x(i)} y={H - B + 18} textAnchor="middle" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">{HALVING_YEARS[i]}</text>
          </g>
        ))}
        <text x={x(todayIdx) + 10} y={y(s[todayIdx]) + 20} className="font-sans tabular-nums" fontSize="11" fill="var(--accent)">
          2024 halving · {s[todayIdx].toLocaleString("en-US")} BTC issued
        </text>
        <text x={W - R} y={y(21e6) - 8} textAnchor="end" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-2)">limit ≈ {final.toLocaleString("en-US", { maximumFractionDigits: 4 })} BTC</text>
        <text x={L} y={H - 8} className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">each step = 210,000 blocks</text>
      </svg>
    </div>
  );
}

/* --------------------------- Purchasing power --------------------------- */

export function PurchasingPower() {
  const years = 30;
  const W = 640, H = 280, L = 48, R = 80, T = 20, B = 40;
  const x = (t: number) => L + (t / years) * (W - L - R);
  const y = (v: number) => T + (1 - v / 100) * (H - T - B);
  const series = [
    { r: 0.02, color: "var(--ink)", label: "2% a year" },
    { r: 0.05, color: "var(--accent)", label: "5% a year" },
  ];
  const pathFor = (r: number) =>
    Array.from({ length: years + 1 }, (_, t) => `${t === 0 ? "M" : "L"}${x(t)},${y(100 / Math.pow(1 + r, t))}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-3xl" role="img" aria-labelledby="pp-t pp-d">
      <title id="pp-t">What 100 units of money buy over 30 years</title>
      <desc id="pp-d">
        {`At 2% inflation, 100 buys about ${Math.round(100 / Math.pow(1.02, 30))} after 30 years. At 5%, about ${Math.round(100 / Math.pow(1.05, 30))}.`}
      </desc>
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--rule)" strokeDasharray="2 4" />
          <text x={L - 8} y={y(v) + 4} textAnchor="end" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">{v}</text>
        </g>
      ))}
      {[0, 10, 20, 30].map((t) => (
        <text key={t} x={x(t)} y={H - B + 18} textAnchor="middle" className="font-sans tabular-nums" fontSize="11" fill="var(--ink-3)">{t === 0 ? "today" : `${t} yrs`}</text>
      ))}
      {series.map((s) => {
        const end = 100 / Math.pow(1 + s.r, years);
        return (
          <g key={s.r}>
            <path d={pathFor(s.r)} fill="none" stroke={s.color} strokeWidth="2.25" />
            <circle cx={x(years)} cy={y(end)} r="3.5" fill={s.color} />
            <text x={x(years) + 8} y={y(end) - 2} className="font-sans tabular-nums" fontSize="12" fill={s.color}>{end.toFixed(0)}</text>
            <text x={x(years) + 8} y={y(end) + 12} className="font-sans tabular-nums" fontSize="10" fill="var(--ink-3)">{s.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
