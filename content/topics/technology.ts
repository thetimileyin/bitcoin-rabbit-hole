import type { Topic } from "../types";

const DEV_TX = {
  title: "Bitcoin Developer Guide: Transactions",
  publisher: "developer.bitcoin.org",
  url: "https://developer.bitcoin.org/devguide/transactions.html",
};
const DEV_CHAIN = {
  title: "Bitcoin Developer Guide: Block Chain",
  publisher: "developer.bitcoin.org",
  url: "https://developer.bitcoin.org/devguide/block_chain.html",
};

export const technology: Topic[] = [
  {
    id: "t14",
    slug: "blockchain",
    title: "What is the Blockchain?",
    shortTitle: "Blockchain",
    category: "technology",
    shortDescription:
      "Bitcoin's ledger: a sequence of blocks, each locked to the one before it by a cryptographic hash.",
    introduction:
      "The blockchain is Bitcoin's history book. Every few minutes a new page, a block, is added, listing recent transactions. Each block contains the fingerprint of the one before it, so changing any old page would break every page after it.",
    image: {
      figure: "chain-of-blocks",
      alt: "Three blocks in a row; each block header contains the hash of the previous header, drawn as a link between them.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Picture a notebook where each new page begins by copying a short fingerprint of the page before it. Alter an old page and its fingerprint changes, so the next page no longer matches, and every page after that would have to be rewritten too. In Bitcoin, rewriting a page costs real work." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "That is all a blockchain is: a list of blocks, each pointing back to the one before. What makes Bitcoin's version hard to tamper with is the [[proof-of-work|proof of work]] behind every block, and the thousands of [[bitcoin-nodes|nodes]] that each keep and check their own copy." },
      { type: "p", text: "A block has two parts: a small *header* and a list of [[bitcoin-transaction|transactions]]. The header holds the previous block's hash, a timestamp, a summary of the transactions called the {{merkle-root|Merkle root}}, and the values used for proof of work." },
      { type: "h", text: "Why the links matter" },
      { type: "p", text: "A block's hash is computed with [[sha-256|SHA-256]] over its header. Change one transaction in an old block and its Merkle root changes, so its hash changes. The next block no longer points to it, so that block's hash changes too, and so on to the tip of the chain. To make the edit stick, you would have to redo the proof of work for every block since." },
      { type: "h", text: "An edit, step by step" },
      { type: "list", ordered: true, items: [
        "Someone wants to change a payment in a block from a week ago, about 1,000 blocks back.",
        "Changing it changes that block's Merkle root, and so its hash.",
        "The next block now points to a hash that no longer exists. They must redo its proof of work, then the next block's, and so on for all 1,000 blocks.",
        "Meanwhile the rest of the network keeps adding a block about every ten minutes. To catch up, they would need more computing power than everyone else combined, a {{majority-attack|51% attack}}.",
        "Even then, nodes would reject any block that broke the rules. Enough work could rewrite the attacker's own recent payments, but not forge other people's signatures or create extra coins.",
      ] },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“It's a database of balances.”** It isn't. Balances are worked out from unspent outputs, called [[utxos|UTXOs]].",
        "**“It's stored somewhere central.”** Every full node keeps and checks its own copy.",
        "**“A block is final the moment it appears.”** Recent blocks can occasionally be replaced if two miners find blocks at once, called a {{reorg|reorg}}. That risk shrinks quickly as more blocks are added on top.",
        "**“A blockchain makes anything trustworthy.”** It only shows the record hasn't been changed afterwards. If false information goes in, the chain keeps the false information.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Your payment history is permanent.** Once a few blocks are on top, it is there for good, and anyone can read it.",
        "**You can look anything up.** A {{block-explorer|block explorer}} shows any transaction, block or address in a web browser.",
        "**More confirmations, more certainty.** Waiting for a few blocks on top of a payment is waiting for the cost of reversing it to grow.",
      ] },
      { type: "p", text: "The chain begins with the [[genesis-block|genesis block]] of January 2009. Every block since can be traced back to it, one hash at a time." },
    ],
    tldr: [
      "A blockchain is a chain of blocks. Each lists recent transactions and carries the fingerprint, or hash, of the block before it.",
      "Change anything in an old block and every later block breaks, so the edit would mean redoing the proof of work for all of them.",
      "Thousands of nodes keep their own copy and check every block, so there is no master copy to tamper with.",
      "Everything on it is public and, once a few blocks are on top, effectively permanent.",
    ],
    interestingFact: {
      text: "Satoshi's code and posts wrote “block chain” as two words. The single word “blockchain” spread later, along with the idea of blockchains outside Bitcoin.",
    },
    difficultyLevel: "Starter",
    sources: [
      DEV_CHAIN,
      { title: "Bitcoin: A Peer-to-Peer Electronic Cash System, sections 3 and 4", publisher: "Satoshi Nakamoto, 2008", url: "https://bitcoin.org/bitcoin.pdf" },
      { title: "Bitcoin Developer Reference: Block Chain", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/reference/block_chain.html" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t15",
    slug: "sha-256",
    title: "What is SHA-256?",
    shortTitle: "SHA-256",
    category: "technology",
    shortDescription:
      "The hash function at the heart of Bitcoin: it turns any input into a fixed 256-bit fingerprint.",
    introduction:
      "SHA-256 is a cryptographic hash function. Feed it anything, a word or a whole block, and it returns a 256-bit fingerprint. The same input always gives the same output, but the smallest change produces a completely different one. Try it below: this runs in your browser.",
    image: {
      figure: "sha256-live",
      alt: "Interactive SHA-256 calculator showing the hash of whatever text you type.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Hash functions are one-way. Given a fingerprint, there is no known practical way to work backwards to the input, or to find two different inputs with the same fingerprint. Bitcoin relies on both properties." },
      { type: "h", text: "Where Bitcoin uses it" },
      { type: "list", items: [
        "**Linking blocks.** Each {{block-header|block header}} includes the previous header's hash, forming the [[blockchain|blockchain]].",
        "**Proof of work.** Mining is hashing block headers until a result falls below the target. See [[proof-of-work|proof of work]].",
        "**Transaction IDs.** A transaction's ID is the hash of its data.",
        "**Lightning payments.** A [[lightning-invoice|Lightning invoice]] carries a hash. The secret that produces it is the receipt.",
      ] },
      { type: "p", text: "Bitcoin usually hashes twice, SHA-256 of SHA-256, written SHA256d. It is a small defensive choice that protects against a class of attacks called length extension." },
      { type: "definition", term: "256 bits", text: "64 hexadecimal characters, about 1.16 × 10⁷⁷ possible outputs." },
      { type: "p", text: "SHA-256 was designed by the US National Security Agency and published by NIST in 2001 as part of the SHA-2 family. It is used widely outside Bitcoin, including for securing websites." },
    ],
    tldr: [
      "SHA-256 turns any input into a fixed 256-bit fingerprint. The same input always gives the same output.",
      "Change one character and the fingerprint changes completely.",
      "It is one-way: there is no practical way to work back to the input or find two inputs with the same output.",
      "Bitcoin uses it to link blocks, for proof of work, for transaction IDs and in Lightning payments, usually hashing twice.",
    ],
    interestingFact: {
      text: "Change a single letter in the input and, on average, about half of the 256 output bits flip. That is called the avalanche effect. You can watch it happen above.",
    },
    difficultyLevel: "Intermediate",
    sources: [
      { title: "FIPS 180-4: Secure Hash Standard", publisher: "NIST", url: "https://csrc.nist.gov/pubs/fips/180-4/upd1/final" },
      { title: "Block hashing algorithm", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Block_hashing_algorithm" },
      DEV_CHAIN,
    ],
    publishedStatus: "published",
  },
  {
    id: "t16",
    slug: "utxos",
    title: "What are UTXOs?",
    shortTitle: "UTXOs",
    category: "technology",
    shortDescription:
      "Unspent transaction outputs: the individual “coins” your bitcoin balance is actually made of.",
    introduction:
      "Bitcoin doesn't keep account balances. It keeps a set of unspent transaction outputs, or UTXOs. Each one is a specific amount locked to a specific key. Your wallet balance is simply the sum of the UTXOs you can unlock.",
    image: {
      figure: "utxo-flow",
      alt: "Diagram of two UTXOs, 0.3 and 0.5 BTC, spent together to pay 0.6 BTC, with 0.199 BTC change and 0.001 BTC fee.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Think of UTXOs as banknotes of any size. You can't tear a note in half. To pay, you hand over whole notes and get change back. A [[bitcoin-transaction|transaction]] does exactly that: it consumes whole UTXOs as inputs and creates new ones as outputs. One output goes to the recipient, and usually one goes back to you as change." },
      { type: "h", text: "The fee is what's left over" },
      { type: "p", text: "Bitcoin transactions don't state a fee. The fee is simply the inputs minus the outputs. Forget to add a {{change-output|change output}}, and the whole difference goes to the miner. Wallets do this arithmetic for you." },
      { type: "figure", figure: "utxo-picker", caption: "Pick which coins to spend. Fees here assume 10 sats per virtual byte and standard single-signature (P2WPKH) inputs and outputs." },
      { type: "h", text: "Why this design" },
      { type: "list", items: [
        "**Easy to verify.** A [[bitcoin-nodes|node]] only needs to check that each input exists in the {{utxo-set|UTXO set}} and is spent once.",
        "**Parallel.** Independent UTXOs can be checked independently.",
        "**Precise.** Each output has exactly one spending condition, from a simple signature to a multi-party contract, like a [[lightning-channels|Lightning channel]].",
      ] },
      { type: "p", text: "There is a privacy cost. When a wallet combines several UTXOs in one transaction, observers can reasonably guess they belong to the same person. That is the starting point for [[transaction-privacy|transaction privacy]] and [[coinjoin|CoinJoin]]." },
    ],
    tldr: [
      "Bitcoin keeps no balances. It keeps unspent transaction outputs, UTXOs: amounts each locked to a key.",
      "Your balance is the sum of the UTXOs your wallet can unlock.",
      "Like banknotes, they are spent whole: a transaction uses some up and creates new ones, including change back to you.",
      "The fee is whatever is left over: inputs minus outputs.",
      "Spending several UTXOs together hints that they share an owner, which matters for privacy.",
    ],
    interestingFact: {
      text: "A {{full-node|full node}} keeps only the current UTXO set in fast storage, a few gigabytes, rather than the whole history. That is how it can check new transactions quickly.",
    },
    difficultyLevel: "Intermediate",
    sources: [
      DEV_TX,
      { title: "Bitcoin: A Peer-to-Peer Electronic Cash System, section 9: Combining and Splitting Value", publisher: "Satoshi Nakamoto, 2008", url: "https://bitcoin.org/bitcoin.pdf" },
      { title: "Bitcoin Developer Reference: Transactions", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/reference/transactions.html" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t17",
    slug: "bitcoin-transaction",
    title: "What is a Bitcoin Transaction?",
    shortTitle: "Transactions",
    category: "technology",
    shortDescription:
      "A signed message that spends existing coins and creates new ones, broadcast to the network and confirmed by miners.",
    introduction:
      "A Bitcoin transaction is a small, signed data structure. It says which existing coins to spend, proves you are allowed to spend them, and says where the value goes. Once it is in a block, it is part of the permanent record.",
    image: {
      figure: "tx-anatomy",
      alt: "Annotated anatomy of a transaction: version, inputs with signatures, outputs with amounts and locking scripts, and locktime.",
      size: "wide",
    },
    content: [
      { type: "h", text: "Life of a transaction" },
      { type: "list", ordered: true, items: [
        "Your wallet picks [[utxos|UTXOs]] to spend, sets outputs for the recipient and for change, and signs with your {{private-key|private key}}.",
        "It broadcasts the transaction to [[bitcoin-nodes|nodes]], which check it and pass it on. It waits in each node's {{mempool|mempool}}.",
        "A [[bitcoin-mining|miner]] includes it in a block, usually choosing the transactions paying the most fee per byte.",
        "It now has one {{confirmation|confirmation}}. Each block added on top adds another and makes it harder to reverse.",
      ] },
      { type: "figure", figure: "payment-journey", caption: "Follow a payment from your wallet to six confirmations. The mempool is simulated, with blocks arriving every few seconds instead of every ten minutes." },
      { type: "h", text: "Signatures, not accounts" },
      { type: "p", text: "Each output is locked by a small script, usually “whoever can produce a signature for this {{public-key|public key}}”. Each input unlocks a previous output by providing that signature. Nobody checks your identity. They check the mathematics." },
      { type: "p", text: "Two upgrades changed how signatures are stored. {{segwit|SegWit}} (2017) moved signature data into a separate *witness* section, which fixed a long-standing bug and increased capacity. {{taproot|Taproot}} (2021) made complex spending conditions look like ordinary payments when they are used cooperatively." },
      { type: "p", text: "Because every transaction is public, how you build one affects your [[transaction-privacy|privacy]]. And because each one takes block space, fees rise when demand is high, one reason payments also move to the [[lightning-network|Lightning Network]]." },
    ],
    tldr: [
      "A transaction is a signed message that spends existing coins and creates new ones.",
      "Your wallet picks the coins, sets the outputs and signs with your private key.",
      "Nodes check it and pass it on. It waits in the mempool until a miner puts it in a block.",
      "Each block added on top is another confirmation and makes it harder to reverse.",
      "Nobody checks who you are, only that the signature is valid. Fees rise when blocks are in demand.",
    ],
    interestingFact: {
      text: "The first transaction between two people was 10 BTC from Satoshi Nakamoto to Hal Finney, in block 170 on 12 January 2009.",
      source: { title: "The complete writings of Satoshi Nakamoto", publisher: "Satoshi Nakamoto Institute", url: "https://satoshi.nakamotoinstitute.org/" },
    },
    difficultyLevel: "Intermediate",
    sources: [
      DEV_TX,
      { title: "BIP 141: Segregated Witness", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki" },
      { title: "BIP 341: Taproot", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t35",
    slug: "bitcoin-fees",
    title: "How do Bitcoin fees work?",
    shortTitle: "Fees",
    category: "technology",
    shortDescription: "You bid for space in the next block. Fees depend on size and demand, not on how much you send.",
    introduction:
      "Every Bitcoin payment pays a small fee to the miner who includes it in a block. Blocks have limited space, so when lots of people want to send at once, they bid against each other. The fee depends on how much space your payment takes up, not on how much money it moves.",
    image: {
      figure: "fee-queue",
      alt: "Diagram: waiting payments sorted by fee rate, with the highest bids filling the next block first.",
    },
    content: [
      { type: "p", text: "A block can hold only so much data, roughly 4 million weight units, which works out at somewhere around 3,000 to 4,000 ordinary payments. A new block comes about every ten minutes. When more payments are waiting than fit, miners pick the ones that pay the most for the space they use." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "Picture a lift that leaves every ten minutes with room for a fixed number of people. Anyone can join the queue, and everyone holds up a tip. When the queue is short, a small tip gets you on the next lift. When it is long, the biggest tippers go first and the rest wait." },
      { type: "h", text: "Fee rate, not amount" },
      { type: "p", text: "Fees are measured as a {{fee-rate|fee rate}}: satoshis per virtual byte (sat/vB) of space. A typical payment is a few hundred {{virtual-byte|virtual bytes}}. Sending £10 or £10 million can take exactly the same space, and so cost the same. What makes a payment bigger is spending many small coins at once, because each one adds inputs. See [[utxos|UTXOs]]." },
      { type: "h", text: "The waiting room" },
      { type: "p", text: "Unconfirmed payments wait in each node's {{mempool|mempool}}. Wallets look at how busy it is and suggest fees for confirmation in the next block, within an hour, or whenever. Busy times, such as sharp price moves, push fees up; quiet weekends often bring them down." },
      { type: "h", text: "If you paid too little" },
      { type: "list", items: [
        "**Replace by fee.** Many wallets let you resend the same payment with a higher fee. See {{replace-by-fee|replace by fee}}.",
        "**Child pays for parent.** The recipient spends the unconfirmed coins with a high fee, and miners take both together. See {{cpfp|CPFP}}.",
        "**Wait.** When the queue clears, low-fee payments confirm too. Nodes eventually drop very old ones, and the coins become spendable again.",
      ] },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“Fees go to Bitcoin the company.”** They go to the miner who includes your payment in a block. There is no company.",
        "**“Bigger payments cost more.”** Only if they use more space.",
        "**“A stuck payment is lost.”** It is waiting. It either confirms, gets replaced, or is eventually dropped.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Not in a hurry? Choose a lower fee** and let it confirm later.",
        "**Consolidate small coins when fees are low,** so future payments are smaller.",
        "**For frequent small payments,** the [[lightning-network|Lightning Network]] avoids paying for block space each time.",
      ] },
    ],
    tldr: [
      "Each payment pays a fee to the miner who puts it in a block.",
      "Blocks have limited space, so when many people send at once they bid against each other.",
      "Fees are charged per byte of space, not per pound or dollar sent.",
      "If a payment is stuck, you can often raise the fee with replace by fee, or the recipient can use CPFP.",
    ],
    interestingFact: {
      text: "Fees are not written into a transaction at all. The fee is whatever is left over when the outputs add up to less than the inputs, and the miner who includes the transaction collects it.",
      source: { title: "Transaction fees", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Transaction_fees" },
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Transaction fees", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Transaction_fees" },
      { title: "Miner fees", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Miner_fees" },
      { title: "BIP 125: Opt-in full replace-by-fee signaling", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0125.mediawiki" },
      { title: "FAQ", publisher: "mempool.space", url: "https://mempool.space/docs/faq" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t36",
    slug: "public-private-keys",
    title: "What are private and public keys?",
    shortTitle: "Keys",
    category: "technology",
    shortDescription: "A secret number and a matching public one: you sign with the first, anyone checks with the second.",
    introduction:
      "Every bitcoin is locked to a public key and unlocked with the matching private key. The private key is a secret number; the public key is worked out from it in a way that can't be reversed. That lets you prove you own coins without ever revealing the secret.",
    image: {
      figure: "key-pair",
      alt: "Diagram: a private key produces a public key, which produces an address. Each step is one-way.",
    },
    content: [
      { type: "p", text: "A {{private-key|private key}} is a random number of 256 bits, so large that picking the same one as someone else by chance is not a realistic worry. A {{public-key|public key}} is calculated from it using elliptic curve arithmetic on a curve called secp256k1. An [[bitcoin-address|address]] is a shorter, checksummed form derived from the public key." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "Imagine a seal that only you own and a description of its pattern that you publish. Anyone can check whether a wax mark matches the published pattern, but nobody can make the seal from the description. Your private key is the seal; your public key is the pattern." },
      { type: "h", text: "Three one-way steps" },
      { type: "list", ordered: true, items: [
        "**Private key to public key.** Easy to calculate forwards; no known practical way back.",
        "**Public key to address.** Usually a hash, using [[sha-256|SHA-256]] and another hash function, plus a checksum.",
        "**Signing.** To spend, your wallet uses the private key to sign the transaction. Nodes check the signature against the public key.",
      ] },
      { type: "h", text: "Signatures" },
      { type: "p", text: "A digital signature proves that whoever made it had the private key, and that the transaction hasn't changed since. Change one byte and the signature fails. Bitcoin originally used {{ecdsa|ECDSA}} signatures. Since the {{taproot|Taproot}} upgrade in 2021, it also uses {{schnorr-signature|Schnorr signatures}}, which are simpler and allow several signers to combine into one." },
      { type: "h", text: "Where wallets fit" },
      { type: "p", text: "A [[bitcoin-wallet|wallet]] manages thousands of key pairs for you, all derived from one [[seed-phrase|seed phrase]]. You almost never see a private key directly, which is a good thing." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“Bitcoin encrypts my coins.”** Nothing is encrypted. Coins are locked by public conditions; keys produce signatures that meet them.",
        "**“Someone can work out my private key from my address.”** There is no known practical way.",
        "**“Quantum computers can already break it.”** Not today. It is an active research question, and Bitcoin could adopt new signature schemes if it becomes a real threat.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Your private keys, through your seed phrase, are the only proof of ownership.** Protect them.",
        "**Addresses and public keys are safe to share.** They let people pay and check you, not spend.",
      ] },
    ],
    tldr: [
      "A private key is a secret number. The public key is calculated from it, and there is no practical way back.",
      "Addresses are a short form made from the public key, so they are safe to share.",
      "To spend, your wallet signs with the private key, and nodes check the signature against the public key.",
      "Wallets manage all of this for you from one seed phrase.",
    ],
    interestingFact: {
      text: "Schnorr signatures, added with Taproot in 2021, let several people combine their keys and signatures so the result looks like one ordinary signature on the blockchain.",
      source: { title: "BIP 340: Schnorr signatures for secp256k1", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki" },
    },
    difficultyLevel: "Intermediate",
    sources: [
      { title: "Private key", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Private_key" },
      { title: "Secp256k1", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Secp256k1" },
      { title: "Technical background of version 1 Bitcoin addresses", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Technical_background_of_version_1_Bitcoin_addresses" },
      { title: "BIP 340: Schnorr signatures for secp256k1", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki" },
    ],
    publishedStatus: "published",
  },
];
