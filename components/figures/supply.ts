/** Bitcoin's issuance schedule, computed in satoshis from the protocol rule. Shared by the supply figures. */

export const HALVING = 210_000;
export const LAST_ERA = 32; // eras 0–32 pay a subsidy; from era 33 it rounds down to zero
export const END = (LAST_ERA + 1) * HALVING;
/** Blocks in a year at the ten-minute target. */
export const BLOCKS_PER_YEAR = 52_560;

export const subsidy = (era: number) => Math.floor(5_000_000_000 / 2 ** era);

/** Satoshis issued before block height h. */
export function supplyAt(h: number) {
  let s = 0;
  for (let e = 0; e <= LAST_ERA; e++) {
    const start = e * HALVING;
    if (h <= start) break;
    s += Math.min(HALVING, h - start) * subsidy(e);
  }
  return s;
}

export const MAX_SUPPLY = supplyAt(END);

/** Known halving dates; after the last one, ten-minute blocks. */
const ANCHORS: [number, number][] = [
  [0, Date.UTC(2009, 0, 3)],
  [210_000, Date.UTC(2012, 10, 28)],
  [420_000, Date.UTC(2016, 6, 9)],
  [630_000, Date.UTC(2020, 4, 11)],
  [840_000, Date.UTC(2024, 3, 20)],
];

/** Estimated timestamp (ms) of block height h. */
export function dateAt(h: number) {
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

/** Rough current height from the clock: the 2024 halving plus ten-minute blocks. */
export const heightNow = () => 840_000 + Math.floor((Date.now() - Date.UTC(2024, 3, 20, 0, 9)) / 600_000);
