import type { Category } from "./types";

export const categories: Category[] = [
  {
    id: "basics",
    name: "Bitcoin Basics",
    phrase: "the basics",
    description: "What Bitcoin is, who made it, and the network that keeps it running.",
    glyph: "₿",
  },
  {
    id: "using",
    name: "Using Bitcoin",
    phrase: "using it",
    description: "Wallets, keys, buying, sending and staying safe.",
    glyph: "¤",
  },
  {
    id: "mining",
    name: "Mining",
    phrase: "mining",
    description: "How new blocks are found, and why it takes so much work.",
    glyph: "#",
  },
  {
    id: "money",
    name: "Money & Economics",
    phrase: "money",
    description: "What makes money hold its value, and where Bitcoin fits in that argument.",
    glyph: "%",
  },
  {
    id: "technology",
    name: "Technology",
    phrase: "the machinery",
    description: "Hashes, blocks and transactions: the parts that make the ledger work.",
    glyph: "{}",
  },
  {
    id: "privacy",
    name: "Privacy",
    phrase: "privacy",
    description: "What a public ledger reveals, and what people do about it.",
    glyph: "◐",
  },
  {
    id: "payments",
    name: "Payments",
    phrase: "payments",
    description: "The Lightning Network and how fast, small payments work on top of Bitcoin.",
    glyph: "↯",
  },
  {
    id: "history",
    name: "History",
    phrase: "history",
    description: "The moments that turned an idea into a working currency.",
    glyph: "§",
  },
];
