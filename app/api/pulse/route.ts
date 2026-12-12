/**
 * Live network data for the "Right now" panel. Fetched on the server and cached
 * for 30 seconds, so visitors' browsers never contact the data provider directly.
 */
export const revalidate = 30;

const API = "https://mempool.space/api";

interface RawBlock {
  id: string;
  height: number;
  timestamp: number;
  tx_count: number;
  size: number;
}
interface RawRetarget {
  progressPercent: number;
  difficultyChange: number;
  estimatedRetargetDate: number;
  remainingBlocks: number;
  nextRetargetHeight: number;
}

export interface Pulse {
  blocks: { height: number; hash: string; time: number; txs: number }[];
  retarget: { progress: number; change: number; eta: number; remaining: number; height: number };
  /** Network hash rate, hashes a second, estimated over three days. Absent if unavailable. */
  hashrate?: number;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { next: { revalidate: 30 }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function GET() {
  try {
    // The hash rate is optional: the rest of the panel works without it.
    const [blocks, retarget, hashrate] = await Promise.all([
      get<RawBlock[]>("/v1/blocks"),
      get<RawRetarget>("/v1/difficulty-adjustment"),
      get<{ currentHashrate: number }>("/v1/mining/hashrate/3d")
        .then((h) => h.currentHashrate)
        .catch(() => undefined),
    ]);
    const body: Pulse = {
      blocks: blocks.slice(0, 8).map((b) => ({ height: b.height, hash: b.id, time: b.timestamp * 1000, txs: b.tx_count })),
      retarget: {
        progress: retarget.progressPercent,
        change: retarget.difficultyChange,
        eta: retarget.estimatedRetargetDate,
        remaining: retarget.remainingBlocks,
        height: retarget.nextRetargetHeight,
      },
      hashrate,
    };
    return Response.json(body);
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
