/**
 * Content model for Bitcoin Rabbit Hole.
 * Content lives in /content and never imports UI. Components read it through /lib/content.ts.
 *
 * Inline text supports two lightweight marks:
 *   [[slug|label]]  link to another topic (validated at build time)
 *   *text*          emphasis
 */

export type CategoryId =
  | "basics"
  | "mining"
  | "money"
  | "technology"
  | "privacy"
  | "payments"
  | "history"
  | "using";

export type Difficulty = "Starter" | "Intermediate" | "Deep";

export type RelationType =
  | "built-on"
  | "leads-to"
  | "explains"
  | "related-to"
  | "contrasts-with"
  | "predecessor-of";

export type FigureId =
  | "bitcoin-overview"
  | "sats-scale"
  | "node-network"
  | "mining-loop"
  | "pow-miner"
  | "hashrate-scale"
  | "difficulty-epochs"
  | "pool-shares"
  | "purchasing-power"
  | "supply-curve"
  | "chain-of-blocks"
  | "sha256-live"
  | "utxo-flow"
  | "tx-anatomy"
  | "privacy-spectrum"
  | "coinjoin-mix"
  | "common-input"
  | "ln-route"
  | "invoice-anatomy"
  | "channel-balance"
  | "genesis-hex"
  | "pizza-ledger"
  | "utxo-picker"
  | "halving-scrubber"
  | "retarget-sim"
  | "ln-router"
  | "payment-journey"
  | "live-network"
  | "whitepaper-page"
  | "note-promise"
  | "supply-growth"
  | "pizza-plaque"
  | "keys-not-coins"
  | "seed-to-keys"
  | "custody-compare"
  | "where-fees-hide"
  | "spot-the-scam"
  | "address-check"
  | "fee-queue"
  | "key-pair"
  | "backup-map"
  | "hw-signing"
  | "price-drivers"
  | "coin-compare";

/**
 * One glossary entry: a short, sourced definition of a term people look up.
 * Topics are for understanding; terms are for "what does this word mean?".
 * Topic text can point at a term with {{term-slug|label}}, which shows the definition on hover.
 */
export interface GlossaryTerm {
  /** URL-safe id, used in /glossary#slug and {{slug|label}}. */
  slug: string;
  term: string;
  /** Other names people search for, e.g. "memory pool". */
  aka?: string[];
  /** One or two plain sentences. Supports [[topic|label]] links. */
  definition: string;
  /** The topic that explains this in depth. */
  topic?: string;
  /** Related term slugs. */
  see?: string[];
  source: Source;
}

/** A quick guess asked before an interactive figure shows its result. */
export interface Prediction {
  question: string;
  options: string[];
  /** Index into `options`. */
  answer: number;
  /** One or two sentences shown after the guess. */
  explain: string;
}

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "quote"; text: string; cite: string; href?: string }
  | {
      type: "compare";
      columns: { title: string; points: string[] }[];
    }
  | { type: "timeline"; events: { date: string; text: string }[] }
  | { type: "figure"; figure: FigureId; caption: string }
  | { type: "definition"; term: string; text: string };

export interface Source {
  title: string;
  publisher: string;
  url: string;
}

export interface Topic {
  id: string;
  slug: string;
  /** Full question-style title, e.g. "What is Proof of Work?" */
  title: string;
  /** Compact label for maps and lists, e.g. "Proof of Work" */
  shortTitle: string;
  category: CategoryId;
  /** One sentence. Used on cards, map panels and meta descriptions. */
  shortDescription: string;
  /** The standfirst: two or three sentences under the title. */
  introduction: string;
  content: Block[];
  /**
   * Key points for the TL;DR view: 3 to 5 short sentences that stand on their own.
   * When present, readers can switch between the full lesson and these points.
   */
  tldr?: string[];
  interestingFact: { text: string; source?: Source };
  /** Hero visual. Omit to get the typographic fallback. */
  image?: { figure: FigureId; alt: string; size?: "wide" | "inset" };
  difficultyLevel: Difficulty;
  /** Minutes. Computed from word count when omitted. */
  estimatedReadingTime?: number;
  sources: Source[];
  publishedStatus: "published" | "draft";
  /** ISO date (YYYY-MM-DD) of the last editorial review. Defaults to the launch review. */
  lastReviewed?: string;
  /** People whose accepted contributions improved this topic. */
  contributors?: Contributor[];
}

export interface Contributor {
  /** Name or handle, exactly as the contributor asked to be credited. */
  name: string;
  /** Optional profile link. */
  url?: string;
  /** What they contributed, e.g. "Corrected the halving dates". */
  contribution: string;
  /** GitHub issue or pull request number, for the public record. */
  issue?: number;
}

/**
 * A check-yourself question. It must be answerable from the topic's own page.
 * Options are written in any order; the UI shuffles them deterministically per question.
 */
export interface QuizQuestion {
  question: string;
  options: string[];
  /** Index into `options` of the correct answer. */
  answer: number;
  /** Why the answer is right, in one or two sentences. Supports [[slug|label]] links. */
  explanation: string;
}

export interface Relationship {
  from: string;
  to: string;
  type: RelationType;
  /** Why these two topics are connected, in one plain sentence. */
  note: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  /** Used in the homepage sentence: "Fall into ..." */
  phrase: string;
  description: string;
  /** Single glyph used in typographic fallbacks. */
  glyph: string;
}
