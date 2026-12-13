/**
 * "Start here": a short, ordered route through the essentials for a first visit.
 * Progress is remembered in this browser (localStorage), ticked off as each stop is opened.
 */
export const START_PATH = [
  "what-is-bitcoin",
  "satoshi-unit",
  "blockchain",
  "bitcoin-wallet",
  "seed-phrase",
  "self-custody",
  "buying-bitcoin",
  "send-bitcoin",
  "bitcoin-fees",
  "bitcoin-scams",
] as const;

/** Where to go once the path is done. */
export const PATH_DOORS = ["bitcoin-mining", "sound-money", "lightning-network"] as const;

export const PATH_KEY = "brh:path";
export const PATH_EVENT = "brh:path-change";
