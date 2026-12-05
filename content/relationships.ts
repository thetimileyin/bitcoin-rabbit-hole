import type { Relationship } from "./types";

/**
 * The single source of truth for how topics connect.
 * Topic pages, the exploration map and "fall further" suggestions all read from this list.
 * Direction matters: "A built-on B" reads as "A is built on B".
 */
export const relationships: Relationship[] = [
  // Bitcoin Basics
  { from: "what-is-bitcoin", to: "blockchain", type: "built-on", note: "Bitcoin's shared ledger is stored as a chain of blocks." },
  { from: "what-is-bitcoin", to: "proof-of-work", type: "built-on", note: "Proof of work decides who adds the next block, without anyone in charge." },
  { from: "what-is-bitcoin", to: "bitcoin-nodes", type: "built-on", note: "Independent nodes are what enforce Bitcoin's rules." },
  { from: "what-is-bitcoin", to: "satoshi-unit", type: "related-to", note: "Every bitcoin divides into 100 million satoshis." },
  { from: "satoshi-nakamoto", to: "what-is-bitcoin", type: "predecessor-of", note: "Satoshi wrote the whitepaper and the first Bitcoin software." },
  { from: "satoshi-nakamoto", to: "genesis-block", type: "related-to", note: "Satoshi mined the first block and left a newspaper headline inside it." },
  { from: "satoshi-nakamoto", to: "proof-of-work", type: "related-to", note: "The whitepaper adapted proof of work from Adam Back's Hashcash." },
  { from: "satoshi-unit", to: "satoshi-nakamoto", type: "related-to", note: "The smallest unit of bitcoin is named after its creator." },
  { from: "satoshi-unit", to: "supply-cap", type: "explains", note: "The real hard limit is counted in satoshis, not whole bitcoin." },
  { from: "bitcoin-nodes", to: "bitcoin-transaction", type: "related-to", note: "Nodes check and relay every transaction before it reaches a block." },
  { from: "bitcoin-nodes", to: "blockchain", type: "related-to", note: "Every full node keeps and verifies its own copy of the chain." },
  { from: "bitcoin-nodes", to: "transaction-privacy", type: "leads-to", note: "Using your own node stops your wallet revealing your addresses to someone else's server." },

  // Mining
  { from: "bitcoin-mining", to: "proof-of-work", type: "built-on", note: "Mining is the act of doing proof of work." },
  { from: "bitcoin-mining", to: "hash-rate", type: "leads-to", note: "Hash rate measures how much mining is happening." },
  { from: "bitcoin-mining", to: "mining-difficulty", type: "leads-to", note: "Difficulty sets how hard each block is to find." },
  { from: "bitcoin-mining", to: "mining-pools", type: "leads-to", note: "Most miners combine their work in pools to get steadier rewards." },
  { from: "bitcoin-mining", to: "supply-cap", type: "explains", note: "Mining is the only way new bitcoin is issued, on a fixed schedule." },
  { from: "proof-of-work", to: "sha-256", type: "built-on", note: "Bitcoin's proof of work is repeated SHA-256 hashing." },
  { from: "proof-of-work", to: "mining-difficulty", type: "related-to", note: "Difficulty defines how much work counts as enough." },
  { from: "proof-of-work", to: "blockchain", type: "explains", note: "Work piled up in the chain is what makes rewriting history impractical." },
  { from: "hash-rate", to: "mining-difficulty", type: "related-to", note: "When hash rate rises, difficulty rises to keep blocks about ten minutes apart." },
  { from: "hash-rate", to: "sha-256", type: "built-on", note: "Each hash counted in the hash rate is a double SHA-256 of a block header." },
  { from: "mining-pools", to: "hash-rate", type: "related-to", note: "Pools add up many miners' hash rate to find blocks more often." },
  { from: "mining-pools", to: "bitcoin-nodes", type: "contrasts-with", note: "Pools build blocks; nodes decide whether those blocks are valid." },
  { from: "mining-difficulty", to: "genesis-block", type: "related-to", note: "Difficulty started at 1 with the genesis block." },

  // Money & Economics
  { from: "fiat-money", to: "inflation", type: "leads-to", note: "Money that can be issued at will can lose purchasing power over time." },
  { from: "fiat-money", to: "sound-money", type: "contrasts-with", note: "Sound money is defined largely by what fiat money is not." },
  { from: "inflation", to: "supply-cap", type: "contrasts-with", note: "Bitcoin's new supply shrinks on a published schedule nobody can change alone." },
  { from: "inflation", to: "sound-money", type: "leads-to", note: "Worry about inflation is what draws many people to the idea of sound money." },
  { from: "bitcoin-mining", to: "inflation", type: "related-to", note: "The new coins in every block are Bitcoin's own, steadily shrinking, monetary inflation." },
  { from: "sound-money", to: "supply-cap", type: "related-to", note: "Fixed supply is central to the sound-money case for bitcoin." },
  { from: "sound-money", to: "what-is-bitcoin", type: "related-to", note: "Many people first think of Bitcoin as an argument about money." },

  // Technology
  { from: "blockchain", to: "sha-256", type: "built-on", note: "Each block commits to the previous one by its hash." },
  { from: "blockchain", to: "bitcoin-transaction", type: "related-to", note: "Blocks are bundles of transactions." },
  { from: "utxos", to: "bitcoin-transaction", type: "explains", note: "Transactions spend old outputs and create new ones." },
  { from: "utxos", to: "transaction-privacy", type: "leads-to", note: "How you combine coins can reveal that they belong together." },
  { from: "utxos", to: "coinjoin", type: "related-to", note: "CoinJoin works by combining UTXOs from many people in one transaction." },
  { from: "bitcoin-transaction", to: "bitcoin-mining", type: "leads-to", note: "Miners choose which waiting transactions to include, mostly by fee." },

  // Privacy
  { from: "is-bitcoin-anonymous", to: "blockchain", type: "built-on", note: "Every transaction is published on the blockchain for anyone to read." },
  { from: "is-bitcoin-anonymous", to: "transaction-privacy", type: "leads-to", note: "Knowing it is not anonymous leads to the question of what you can do about it." },
  { from: "is-bitcoin-anonymous", to: "coinjoin", type: "leads-to", note: "CoinJoin is one of the oldest responses to on-chain tracing." },
  { from: "coinjoin", to: "transaction-privacy", type: "related-to", note: "CoinJoin is one tool among several for better on-chain privacy." },
  { from: "coinjoin", to: "bitcoin-transaction", type: "built-on", note: "A CoinJoin is an ordinary transaction with many participants." },
  { from: "transaction-privacy", to: "lightning-network", type: "related-to", note: "Individual Lightning payments are not published on the blockchain." },

  // Payments
  { from: "lightning-network", to: "bitcoin-transaction", type: "built-on", note: "Channels are opened and closed with ordinary on-chain transactions." },
  { from: "lightning-network", to: "lightning-channels", type: "built-on", note: "The network is a web of two-party payment channels." },
  { from: "lightning-network", to: "lightning-invoice", type: "leads-to", note: "To get paid on Lightning, you usually share an invoice." },
  { from: "lightning-invoice", to: "lightning-channels", type: "related-to", note: "Paying an invoice means routing value through channels." },
  { from: "lightning-invoice", to: "sha-256", type: "built-on", note: "An invoice carries the SHA-256 hash of a secret; revealing the secret proves payment." },
  { from: "lightning-invoice", to: "satoshi-unit", type: "built-on", note: "Lightning amounts are counted in satoshis, and even thousandths of a satoshi." },
  { from: "lightning-channels", to: "utxos", type: "built-on", note: "A channel is one shared UTXO locked to two people's keys." },

  // History
  { from: "genesis-block", to: "blockchain", type: "predecessor-of", note: "The genesis block is the first link in the chain." },
  { from: "genesis-block", to: "fiat-money", type: "related-to", note: "Its hidden message refers to bank bailouts." },
  { from: "pizza-transaction", to: "bitcoin-transaction", type: "related-to", note: "One of the most famous transactions ever recorded." },
  { from: "pizza-transaction", to: "satoshi-unit", type: "related-to", note: "Ten thousand bitcoin is one trillion satoshis." },
  { from: "pizza-transaction", to: "lightning-network", type: "leads-to", note: "Everyday purchases like this are what Lightning was designed for." },
];
