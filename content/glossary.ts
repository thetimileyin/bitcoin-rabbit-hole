import type { GlossaryTerm, Source } from "./types";

/*
 * The glossary: short, sourced definitions of the words people look up.
 * House style as everywhere else: plain words, no em or en dashes, one idea per sentence.
 * Each term names the topic that explains it in depth, where there is one.
 */

const S = (title: string, publisher: string, url: string): Source => ({ title, publisher, url });
const BIP = (n: number, title: string) =>
  S(`BIP ${n}: ${title}`, "Bitcoin Improvement Proposals", `https://github.com/bitcoin/bips/blob/master/bip-${String(n).padStart(4, "0")}.mediawiki`);
const OPTECH = (path: string, title: string) => S(title, "Bitcoin Optech", `https://bitcoinops.org/en/topics/${path}/`);
const WIKI = (page: string, title: string) => S(title, "Bitcoin Wiki", `https://en.bitcoin.it/wiki/${page}`);
const DEV = (path: string, title: string) => S(title, "Bitcoin Developer Documentation", `https://developer.bitcoin.org/${path}`);
const BOLT = (file: string, title: string) => S(title, "Lightning BOLTs", `https://github.com/lightning/bolts/blob/master/${file}`);

const WHITEPAPER = S("Bitcoin: A Peer-to-Peer Electronic Cash System", "Satoshi Nakamoto", "https://bitcoin.org/bitcoin.pdf");
const LN_PAPER = S("The Bitcoin Lightning Network", "Joseph Poon and Thaddeus Dryja", "https://lightning.network/lightning-network-paper.pdf");
const DEV_TX = DEV("devguide/transactions.html", "Developer Guide: Transactions");
const DEV_CHAIN = DEV("devguide/block_chain.html", "Developer Guide: Block Chain");
const DEV_MINING = DEV("devguide/mining.html", "Developer Guide: Mining");
const DEV_WALLETS = DEV("devguide/wallets.html", "Developer Guide: Wallets");
const DEV_P2P = DEV("devguide/p2p_network.html", "Developer Guide: P2P Network");
const REF_CHAIN = DEV("reference/block_chain.html", "Developer Reference: Block Chain");
const REF_TX = DEV("reference/transactions.html", "Developer Reference: Transactions");
const SUPPLY = WIKI("Controlled_supply", "Controlled supply");

export const glossary: GlossaryTerm[] = [
  {
    slug: "address",
    term: "Address",
    definition:
      "A short string you give someone so they can pay you, such as one starting with bc1. It encodes the condition for spending coins sent to it, usually tied to a public key. A fresh address for each payment helps privacy.",
    topic: "bitcoin-transaction",
    see: ["public-key", "address-reuse", "bech32"],
    source: DEV_TX,
  },
  {
    slug: "address-reuse",
    term: "Address reuse",
    definition:
      "Receiving more than one payment to the same address. Anyone can then link those payments together on the public ledger, which is why wallets create a new address every time.",
    topic: "transaction-privacy",
    see: ["address", "chain-analysis", "silent-payments"],
    source: WIKI("Address_reuse", "Address reuse"),
  },
  {
    slug: "asic",
    term: "ASIC",
    aka: ["mining rig", "application-specific integrated circuit"],
    definition:
      "A chip built to do one job. Bitcoin mining ASICs do nothing but compute SHA-256 hashes, far faster per watt than any general-purpose computer, which is why ordinary computers can no longer mine profitably.",
    topic: "bitcoin-mining",
    see: ["hash-rate", "miner", "sha-256"],
    source: WIKI("ASIC", "ASIC"),
  },
  {
    slug: "bech32",
    term: "Bech32 and Bech32m",
    aka: ["bc1 address", "native SegWit address"],
    definition:
      "The address formats that start with bc1. They use only lowercase letters and digits, with a checksum that catches most typing mistakes. Bech32 is used for SegWit addresses (bc1q), Bech32m for Taproot addresses (bc1p).",
    see: ["address", "segwit", "taproot"],
    source: BIP(350, "Bech32m format for v1+ witness addresses"),
  },
  {
    slug: "bip",
    term: "BIP",
    aka: ["Bitcoin Improvement Proposal"],
    definition:
      "A design document proposing a change or a standard for Bitcoin, published for anyone to review. A BIP has no power on its own: a change takes effect only if people choose to run software that implements it.",
    see: ["soft-fork", "bitcoin-core", "consensus-rules"],
    source: S("Bitcoin Improvement Proposals", "GitHub", "https://github.com/bitcoin/bips"),
  },
  {
    slug: "bitcoin-core",
    term: "Bitcoin Core",
    definition:
      "The most widely used Bitcoin node software, descended from the original program Satoshi Nakamoto released in 2009. It is open source and maintained by contributors around the world.",
    topic: "bitcoin-nodes",
    see: ["full-node", "bip"],
    source: S("About Bitcoin Core", "Bitcoin Core", "https://bitcoincore.org/en/about/"),
  },
  {
    slug: "block",
    term: "Block",
    definition:
      "A batch of transactions added to the blockchain, on average every ten minutes. Each block has a header that commits to its transactions and to the hash of the block before it.",
    topic: "blockchain",
    see: ["block-header", "block-height", "block-time"],
    source: DEV_CHAIN,
  },
  {
    slug: "block-explorer",
    term: "Block explorer",
    definition:
      "A website for looking up blocks, transactions and addresses. The data it shows is public, but the site itself can see which addresses and transactions you look up.",
    see: ["txid", "chain-analysis"],
    source: WIKI("Block_chain_browser", "Block chain browser"),
  },
  {
    slug: "block-header",
    term: "Block header",
    definition:
      "The 80-byte summary of a block: version, previous block hash, Merkle root, timestamp, target and nonce. Miners hash the header, not the whole block, when searching for proof of work.",
    topic: "proof-of-work",
    see: ["nonce", "merkle-root", "target"],
    source: REF_CHAIN,
  },
  {
    slug: "block-height",
    term: "Block height",
    definition:
      "A block's position in the chain, counting the genesis block as 0. It is the usual way to refer to a moment in Bitcoin's history, as in “the halving at block 840,000”.",
    topic: "blockchain",
    see: ["block", "genesis-block", "halving"],
    source: REF_CHAIN,
  },
  {
    slug: "block-reward",
    term: "Block reward",
    definition:
      "What the miner of a block receives: the block subsidy of newly issued bitcoin, plus the fees of every transaction in the block.",
    topic: "bitcoin-mining",
    see: ["block-subsidy", "transaction-fee", "coinbase-transaction"],
    source: DEV_MINING,
  },
  {
    slug: "block-subsidy",
    term: "Block subsidy",
    definition:
      "The new bitcoin created in each block. It started at 50 BTC and halves every 210,000 blocks; since April 2024 it is 3.125 BTC. It is the only way new bitcoin is issued.",
    topic: "supply-cap",
    see: ["halving", "block-reward", "supply-cap"],
    source: SUPPLY,
  },
  {
    slug: "block-time",
    term: "Block time",
    definition:
      "The time between blocks. Difficulty keeps the average at ten minutes, but each gap is random: some blocks arrive a minute apart, others take over an hour.",
    topic: "mining-difficulty",
    see: ["difficulty-adjustment", "confirmation"],
    source: DEV_CHAIN,
  },
  {
    slug: "block-weight",
    term: "Block weight",
    aka: ["block size", "weight units"],
    definition:
      "Bitcoin's block size limit since SegWit: at most 4 million weight units per block. Witness data counts a quarter as much as other data, so blocks full of SegWit transactions can be larger than one megabyte.",
    see: ["virtual-byte", "segwit", "witness"],
    source: BIP(141, "Segregated Witness"),
  },
  {
    slug: "blockchain",
    term: "Blockchain",
    definition:
      "Bitcoin's ledger: every block since 2009, each linked to the one before by its hash. Changing an old block would change every hash after it and mean redoing all the proof of work on top.",
    topic: "blockchain",
    see: ["block", "proof-of-work", "hash"],
    source: WHITEPAPER,
  },
  {
    slug: "btc",
    term: "BTC",
    aka: ["bitcoin unit"],
    definition:
      "The ticker for the bitcoin unit. One BTC is 100,000,000 satoshis. By convention, Bitcoin with a capital B means the network and lowercase bitcoin means the currency.",
    topic: "satoshi-unit",
    see: ["satoshi"],
    source: WIKI("Satoshi_(unit)", "Satoshi (unit)"),
  },
  {
    slug: "chain-analysis",
    term: "Chain analysis",
    aka: ["blockchain analysis", "tracing"],
    definition:
      "Tracing payments through the public ledger to link addresses to each other and to real people, using patterns such as coins spent together and amounts that look like change. Companies sell it to exchanges and governments.",
    topic: "is-bitcoin-anonymous",
    see: ["common-input-ownership", "address-reuse", "coinjoin"],
    source: WIKI("Privacy", "Privacy"),
  },
  {
    slug: "change-output",
    term: "Change output",
    aka: ["change"],
    definition:
      "The output that sends leftover value back to the sender. Coins are spent whole, so paying 0.3 BTC from a 0.5 BTC coin pays the recipient and returns about 0.2 BTC to you, minus the fee.",
    topic: "utxos",
    see: ["utxo", "transaction-fee", "output"],
    source: DEV_TX,
  },
  {
    slug: "coin-control",
    term: "Coin control",
    aka: ["coin selection"],
    definition:
      "Choosing exactly which UTXOs a payment spends, instead of letting the wallet pick. It helps keep fees down and avoids merging coins you would rather keep apart.",
    topic: "transaction-privacy",
    see: ["utxo", "common-input-ownership"],
    source: OPTECH("coin-selection", "Coin selection"),
  },
  {
    slug: "coinbase-transaction",
    term: "Coinbase transaction",
    definition:
      "The first transaction in every block, created by the miner to pay themselves the block reward. It spends no earlier coins. The name predates the company called Coinbase.",
    topic: "bitcoin-mining",
    see: ["block-reward", "genesis-block"],
    source: REF_TX,
  },
  {
    slug: "coinjoin",
    term: "CoinJoin",
    definition:
      "One transaction built by several people together, each adding inputs and receiving equal-sized outputs, so an observer cannot tell which output belongs to whom.",
    topic: "coinjoin",
    see: ["payjoin", "chain-analysis", "common-input-ownership"],
    source: OPTECH("coinjoin", "Coinjoin"),
  },
  {
    slug: "cold-storage",
    term: "Cold storage",
    definition:
      "Keeping private keys on something that never touches the internet, such as a hardware wallet or a seed phrase on paper. It protects savings from online attacks at the cost of convenience.",
    see: ["hot-wallet", "hardware-wallet", "seed-phrase"],
    source: WIKI("Cold_storage", "Cold storage"),
  },
  {
    slug: "common-input-ownership",
    term: "Common-input-ownership heuristic",
    definition:
      "The assumption that all inputs of a transaction belong to the same person. It is usually true, which makes it the main tool of chain analysis, and it is exactly what CoinJoin and PayJoin break.",
    topic: "is-bitcoin-anonymous",
    see: ["chain-analysis", "coinjoin", "payjoin"],
    source: WIKI("Common-input-ownership_heuristic", "Common-input-ownership heuristic"),
  },
  {
    slug: "confirmation",
    term: "Confirmation",
    aka: ["confirmations", "confirmed"],
    definition:
      "A transaction gets its first confirmation when it is included in a block, and one more with every block built on top. Each confirmation makes reversing it much more expensive.",
    topic: "bitcoin-transaction",
    see: ["six-confirmations", "double-spend", "reorg"],
    source: WIKI("Confirmation", "Confirmation"),
  },
  {
    slug: "consensus-rules",
    term: "Consensus rules",
    definition:
      "The rules every full node checks for every block and transaction, such as the subsidy amount, the block weight limit and valid signatures. A block that breaks one is rejected, however much work went into it.",
    topic: "bitcoin-nodes",
    see: ["full-node", "soft-fork", "hard-fork"],
    source: DEV_CHAIN,
  },
  {
    slug: "cpfp",
    term: "Child pays for parent",
    aka: ["CPFP"],
    definition:
      "A way to speed up a stuck transaction: spend one of its outputs in a new transaction with a high fee. Miners can only collect that fee by including both, so they take the pair together.",
    topic: "bitcoin-transaction",
    see: ["replace-by-fee", "fee-rate", "mempool"],
    source: OPTECH("cpfp", "Child pays for parent (CPFP)"),
  },
  {
    slug: "custodial-wallet",
    term: "Custodial wallet",
    aka: ["custodian", "exchange account"],
    definition:
      "An account where a company holds the bitcoin and its keys for you, as most exchanges do. Your balance is their promise, so it depends on their honesty and solvency.",
    see: ["self-custody", "private-key"],
    source: WIKI("Securing_your_wallet", "Securing your wallet"),
  },
  {
    slug: "cypherpunk",
    term: "Cypherpunk",
    definition:
      "A member of a movement that formed around a mailing list in the early 1990s, which saw cryptography as a way to protect privacy and individual freedom. Ideas from that circle, such as Hashcash, fed directly into Bitcoin.",
    topic: "satoshi-nakamoto",
    see: ["hashcash", "whitepaper"],
    source: S("A Cypherpunk's Manifesto", "Eric Hughes", "https://www.activism.net/cypherpunk/manifesto.html"),
  },
  {
    slug: "derivation-path",
    term: "Derivation path",
    definition:
      "The route an HD wallet follows from your seed to one particular key, written like m/84'/0'/0'/0/0. Wallets follow standard paths, which is why one seed phrase can be restored in a different wallet.",
    see: ["hd-wallet", "seed-phrase"],
    source: BIP(44, "Multi-Account Hierarchy for Deterministic Wallets"),
  },
  {
    slug: "difficulty",
    term: "Difficulty",
    definition:
      "How hard it is to find a valid block, compared with the easiest possible setting. It rises when more mining power joins and falls when it leaves, so blocks keep arriving about every ten minutes.",
    topic: "mining-difficulty",
    see: ["target", "difficulty-adjustment", "hash-rate"],
    source: WIKI("Difficulty", "Difficulty"),
  },
  {
    slug: "difficulty-adjustment",
    term: "Difficulty adjustment",
    aka: ["retarget"],
    definition:
      "Every 2,016 blocks, roughly two weeks, each node recalculates difficulty from how long those blocks took. Faster than ten minutes on average and difficulty rises; slower and it falls, by at most a factor of four.",
    topic: "mining-difficulty",
    see: ["difficulty", "block-time"],
    source: WIKI("Difficulty", "Difficulty"),
  },
  {
    slug: "double-spend",
    term: "Double spend",
    definition:
      "Spending the same coins twice. Bitcoin prevents it by agreeing on one order of transactions: once a payment is buried under several blocks, replacing it would mean redoing all that proof of work.",
    topic: "blockchain",
    see: ["confirmation", "majority-attack"],
    source: WHITEPAPER,
  },
  {
    slug: "dust",
    term: "Dust",
    definition:
      "An output so small that spending it would cost more in fees than it is worth. Nodes refuse to relay transactions that create outputs below a dust limit, a few hundred satoshis for common output types.",
    topic: "utxos",
    see: ["utxo", "fee-rate"],
    source: OPTECH("uneconomical-outputs", "Uneconomical outputs"),
  },
  {
    slug: "ecdsa",
    term: "ECDSA",
    aka: ["Elliptic Curve Digital Signature Algorithm", "secp256k1"],
    definition:
      "The signature algorithm Bitcoin has used to sign transactions since the start, on an elliptic curve called secp256k1. Taproot added Schnorr signatures alongside it.",
    see: ["schnorr-signature", "private-key", "public-key"],
    source: WIKI("Elliptic_Curve_Digital_Signature_Algorithm", "Elliptic Curve Digital Signature Algorithm"),
  },
  {
    slug: "fee-rate",
    term: "Fee rate",
    aka: ["sat/vB", "sats per vbyte"],
    definition:
      "A transaction's fee divided by its size, in satoshis per virtual byte (sat/vB). Block space is limited, so miners compare fee rates, not total fees, when choosing what to include.",
    topic: "bitcoin-transaction",
    see: ["transaction-fee", "virtual-byte", "mempool"],
    source: DEV_TX,
  },
  {
    slug: "fiat-money",
    term: "Fiat money",
    definition:
      "Money that has value because a government declares it legal tender, not because it can be swapped for a commodity. The dollar has been fiat since 1971, when its link to gold ended.",
    topic: "fiat-money",
    see: ["inflation", "sound-money"],
    source: S("Nixon Ends Convertibility of US Dollars to Gold", "Federal Reserve History", "https://www.federalreservehistory.org/essays/gold-convertibility-ends"),
  },
  {
    slug: "force-close",
    term: "Force close",
    aka: ["unilateral close"],
    definition:
      "Closing a Lightning channel without the other party's cooperation, by publishing the latest signed state. The closer's own funds stay locked for a delay, which gives the other side time to prove the state was out of date.",
    topic: "lightning-channels",
    see: ["payment-channel", "watchtower", "timelock"],
    source: BOLT("05-onchain.md", "BOLT 5: On-chain transaction handling"),
  },
  {
    slug: "full-node",
    term: "Full node",
    definition:
      "A computer that downloads every block and checks every rule for itself, trusting no one. Running one lets you verify payments to you without asking anyone else.",
    topic: "bitcoin-nodes",
    see: ["node", "pruned-node", "light-client"],
    source: S("Running a full node", "Bitcoin.org", "https://bitcoin.org/en/full-node"),
  },
  {
    slug: "genesis-block",
    term: "Genesis block",
    aka: ["block 0"],
    definition:
      "Block 0, mined on 3 January 2009. Its coinbase carries a newspaper headline about bank bailouts, and its 50 BTC reward can never be spent.",
    topic: "genesis-block",
    see: ["block-height", "coinbase-transaction"],
    source: WIKI("Genesis_block", "Genesis block"),
  },
  {
    slug: "halving",
    term: "Halving",
    aka: ["halvening"],
    definition:
      "The cut in the block subsidy by half every 210,000 blocks, about every four years. There have been four so far, in 2012, 2016, 2020 and 2024.",
    topic: "supply-cap",
    see: ["block-subsidy", "supply-cap", "block-height"],
    source: SUPPLY,
  },
  {
    slug: "hard-fork",
    term: "Hard fork",
    definition:
      "A rule change that makes some previously invalid blocks valid. Nodes that don't upgrade reject the new blocks, so if both sides keep mining, the chain splits in two.",
    see: ["soft-fork", "consensus-rules"],
    source: WIKI("Hardfork", "Hardfork"),
  },
  {
    slug: "hardware-wallet",
    term: "Hardware wallet",
    aka: ["signing device"],
    definition:
      "A small device that keeps private keys and signs transactions inside itself, so the keys never touch your computer or phone. You check and approve each payment on its own screen.",
    see: ["cold-storage", "private-key", "psbt"],
    source: WIKI("Hardware_wallet", "Hardware wallet"),
  },
  {
    slug: "hash",
    term: "Hash",
    aka: ["hash function"],
    definition:
      "A fixed-length fingerprint of any data. Change one bit of the input and the hash changes completely, and there is no way to work backwards from a hash to the input.",
    topic: "sha-256",
    see: ["sha-256", "proof-of-work", "merkle-root"],
    source: S("FIPS 180-4: Secure Hash Standard", "NIST", "https://csrc.nist.gov/pubs/fips/180-4/upd1/final"),
  },
  {
    slug: "hash-rate",
    term: "Hash rate",
    aka: ["hashrate", "EH/s", "exahash"],
    definition:
      "How many hashes the whole network tries per second while searching for the next block. It is now counted in hundreds of exahashes per second: hundreds of quintillions of guesses every second.",
    topic: "hash-rate",
    see: ["difficulty", "asic", "majority-attack"],
    source: WIKI("Hash_per_second", "Hash per second"),
  },
  {
    slug: "hashcash",
    term: "Hashcash",
    definition:
      "Adam Back's 1997 proof-of-work scheme against email spam: senders had to find a hash with leading zeros before sending. Bitcoin's mining puzzle descends from it, and the whitepaper cites it.",
    topic: "proof-of-work",
    see: ["proof-of-work", "cypherpunk"],
    source: WIKI("Hashcash", "Hashcash"),
  },
  {
    slug: "hd-wallet",
    term: "HD wallet",
    aka: ["hierarchical deterministic wallet"],
    definition:
      "A wallet that derives all its keys from one seed, in a fixed tree, so a single backup restores every address it will ever use. The scheme is defined in BIP 32.",
    see: ["seed-phrase", "derivation-path", "private-key"],
    source: BIP(32, "Hierarchical Deterministic Wallets"),
  },
  {
    slug: "hot-wallet",
    term: "Hot wallet",
    definition:
      "A wallet whose keys live on an internet-connected device, such as a phone app. Convenient for everyday spending, but more exposed to theft than cold storage.",
    see: ["cold-storage", "wallet"],
    source: WIKI("Cold_storage", "Cold storage"),
  },
  {
    slug: "htlc",
    term: "HTLC",
    aka: ["hashed timelock contract"],
    definition:
      "The contract that makes Lightning routing safe. Each hop can claim its payment only by revealing the secret behind the invoice's payment hash, and the money goes back after a timeout if the payment fails.",
    topic: "lightning-invoice",
    see: ["preimage", "timelock", "routing-fee"],
    source: OPTECH("htlc", "Hash time locked contract (HTLC)"),
  },
  {
    slug: "inbound-liquidity",
    term: "Inbound liquidity",
    aka: ["receiving capacity", "liquidity"],
    definition:
      "How much you can receive over Lightning: the funds on the other side of your channels. A channel you open yourself starts with everything on your side, so it can send but cannot yet receive.",
    topic: "lightning-channels",
    see: ["payment-channel", "lightning-network"],
    source: LN_PAPER,
  },
  {
    slug: "inflation",
    term: "Inflation",
    definition:
      "A general rise in prices, which means each unit of money buys a little less. Many central banks aim for about 2% a year.",
    topic: "inflation",
    see: ["fiat-money", "sound-money", "block-subsidy"],
    source: S("Inflation: Prices on the Rise", "International Monetary Fund", "https://www.imf.org/en/Publications/fandd/issues/Series/Back-to-Basics/Inflation"),
  },
  {
    slug: "input",
    term: "Input",
    definition:
      "The part of a transaction that spends an earlier output, by pointing to it and supplying the signature or other data its locking script asks for.",
    topic: "utxos",
    see: ["output", "utxo", "witness"],
    source: DEV_TX,
  },
  {
    slug: "invoice",
    term: "Lightning invoice",
    aka: ["BOLT 11", "lnbc"],
    definition:
      "A one-time payment request, usually starting with lnbc, that encodes the amount, the recipient's node, an expiry time and a payment hash.",
    topic: "lightning-invoice",
    see: ["preimage", "htlc", "lightning-network"],
    source: BOLT("11-payment-encoding.md", "BOLT 11: Invoice protocol for Lightning payments"),
  },
  {
    slug: "light-client",
    term: "Light client",
    aka: ["SPV", "simplified payment verification", "light wallet"],
    definition:
      "A wallet that checks block headers and proofs that its own transactions are in a block, without downloading every block. It uses far less data than a full node but trusts that the chain with the most work follows the rules.",
    see: ["full-node", "merkle-root"],
    source: WHITEPAPER,
  },
  {
    slug: "lightning-network",
    term: "Lightning Network",
    aka: ["Lightning", "LN"],
    definition:
      "A network of payment channels on top of Bitcoin. Payments hop across channels in seconds for tiny fees, and only channel openings and closings are recorded on the blockchain.",
    topic: "lightning-network",
    see: ["payment-channel", "invoice", "routing-fee"],
    source: LN_PAPER,
  },
  {
    slug: "locking-script",
    term: "Locking script",
    aka: ["scriptPubKey", "output script"],
    definition:
      "The condition attached to an output that says what it takes to spend it. Most say “a valid signature for this key”, but a script can also demand several signatures or a waiting period.",
    topic: "bitcoin-transaction",
    see: ["script", "witness", "multisig"],
    source: DEV_TX,
  },
  {
    slug: "majority-attack",
    term: "51% attack",
    aka: ["majority attack"],
    definition:
      "If one group controlled most of the mining power, it could reverse its own recent payments and stop other transactions from confirming. It still could not take other people's coins or create coins beyond the rules.",
    topic: "proof-of-work",
    see: ["double-spend", "hash-rate", "reorg"],
    source: WIKI("Majority_attack", "Majority attack"),
  },
  {
    slug: "mempool",
    term: "Mempool",
    aka: ["memory pool", "unconfirmed transactions"],
    definition:
      "Each node's waiting room for valid transactions that are not yet in a block. There is no single mempool: every node keeps its own, and when blocks are full, transactions paying higher fee rates leave first.",
    topic: "bitcoin-transaction",
    see: ["fee-rate", "confirmation", "replace-by-fee"],
    source: DEV_P2P,
  },
  {
    slug: "merkle-root",
    term: "Merkle root",
    aka: ["Merkle tree"],
    definition:
      "One hash in the block header that commits to every transaction in the block, made by hashing transactions in pairs, then the results in pairs, up to a single root. It lets a light client prove a transaction is in a block with only a few hashes.",
    see: ["block-header", "light-client", "hash"],
    source: REF_CHAIN,
  },
  {
    slug: "miner",
    term: "Miner",
    definition:
      "Someone running hardware that searches for valid blocks. The miner who finds one earns the block reward and chooses which waiting transactions go in it.",
    topic: "bitcoin-mining",
    see: ["mining-pool", "asic", "block-reward"],
    source: DEV_MINING,
  },
  {
    slug: "mining-pool",
    term: "Mining pool",
    definition:
      "Miners who combine their hash rate and split the rewards by work contributed, trading a rare big win for a steady small income. The pool operator usually chooses the block's transactions.",
    topic: "mining-pools",
    see: ["miner", "hash-rate"],
    source: WIKI("Pooled_mining", "Pooled mining"),
  },
  {
    slug: "multisig",
    term: "Multisig",
    aka: ["multi-signature"],
    definition:
      "Coins locked so that spending needs several signatures, such as any 2 of 3 keys. It is used for shared funds and for backups where losing one key is not a disaster.",
    see: ["locking-script", "p2sh", "taproot"],
    source: WIKI("Multi-signature", "Multi-signature"),
  },
  {
    slug: "node",
    term: "Node",
    definition:
      "A computer running Bitcoin software that connects to others and relays transactions and blocks. A full node also checks every one of them against the rules.",
    topic: "bitcoin-nodes",
    see: ["full-node", "light-client", "mempool"],
    source: DEV_P2P,
  },
  {
    slug: "nonce",
    term: "Nonce",
    definition:
      "A 32-bit field in the block header that miners change on every attempt. When all four billion values fail, they change something else, such as the timestamp, and start again.",
    topic: "proof-of-work",
    see: ["block-header", "target", "hash"],
    source: REF_CHAIN,
  },
  {
    slug: "onion-routing",
    term: "Onion routing",
    definition:
      "How Lightning hides a payment's path. The sender wraps the route in layers of encryption, and each hop can open only its own layer, so it learns just the previous and the next hop.",
    topic: "lightning-network",
    see: ["routing-fee", "htlc"],
    source: BOLT("04-onion-routing.md", "BOLT 4: Onion routing protocol"),
  },
  {
    slug: "output",
    term: "Output",
    definition:
      "The part of a transaction that creates new coins: an amount and a locking script that says who can spend it. Until it is spent, it is a UTXO.",
    topic: "utxos",
    see: ["input", "utxo", "locking-script"],
    source: DEV_TX,
  },
  {
    slug: "p2sh",
    term: "P2SH",
    aka: ["pay to script hash", "3 address"],
    definition:
      "An output type, with addresses starting with 3, that locks coins to the hash of a script. The spender reveals the full script only when spending, which made multisig practical for everyday payments.",
    see: ["multisig", "locking-script", "address"],
    source: BIP(16, "Pay to Script Hash"),
  },
  {
    slug: "passphrase",
    term: "Passphrase",
    aka: ["25th word", "BIP39 passphrase"],
    definition:
      "An optional extra word or phrase added to a seed phrase. The same words with a different passphrase open a completely different wallet, which protects you if someone finds the words.",
    see: ["seed-phrase", "hd-wallet"],
    source: BIP(39, "Mnemonic code for generating deterministic keys"),
  },
  {
    slug: "payjoin",
    term: "PayJoin",
    aka: ["P2EP"],
    definition:
      "A payment where the recipient adds one of their own inputs. It looks like an ordinary payment, but it breaks the assumption that all inputs belong to the sender and hides the real amount paid.",
    topic: "transaction-privacy",
    see: ["coinjoin", "common-input-ownership"],
    source: OPTECH("payjoin", "Payjoin"),
  },
  {
    slug: "payment-channel",
    term: "Payment channel",
    aka: ["channel", "Lightning channel"],
    definition:
      "Two people lock bitcoin in a shared 2-of-2 output, then pay each other by signing new balance splits off the blockchain. Only the opening and the final closing transactions are recorded on-chain.",
    topic: "lightning-channels",
    see: ["force-close", "inbound-liquidity", "lightning-network"],
    source: LN_PAPER,
  },
  {
    slug: "pizza-day",
    term: "Bitcoin Pizza Day",
    definition:
      "22 May, the anniversary of the 2010 purchase of two pizzas for 10,000 BTC: the first widely known purchase of real goods with bitcoin.",
    topic: "pizza-transaction",
    see: ["btc"],
    source: WIKI("Laszlo_Hanyecz", "Laszlo Hanyecz"),
  },
  {
    slug: "preimage",
    term: "Preimage",
    aka: ["payment secret", "payment hash"],
    definition:
      "The secret whose hash appears in a Lightning invoice. Paying the invoice passes the preimage back hop by hop to the payer, who can then prove the payment was made.",
    topic: "lightning-invoice",
    see: ["htlc", "invoice", "hash"],
    source: BOLT("11-payment-encoding.md", "BOLT 11: Invoice protocol for Lightning payments"),
  },
  {
    slug: "private-key",
    term: "Private key",
    definition:
      "A secret number that lets you spend coins. Anyone who knows it can spend them, and if it is lost the coins cannot be recovered. Wallets usually derive keys from a seed phrase.",
    see: ["public-key", "seed-phrase", "self-custody"],
    source: DEV_WALLETS,
  },
  {
    slug: "proof-of-work",
    term: "Proof of work",
    aka: ["PoW"],
    definition:
      "Evidence that a lot of computation was done. In Bitcoin it is a block header whose hash is below the target: costly to produce, trivial to check.",
    topic: "proof-of-work",
    see: ["target", "nonce", "hashcash"],
    source: WHITEPAPER,
  },
  {
    slug: "psbt",
    term: "PSBT",
    aka: ["partially signed Bitcoin transaction"],
    definition:
      "A standard format for passing an unsigned or partly signed transaction between wallets and devices, for example from a computer to a hardware wallet and back.",
    see: ["hardware-wallet", "multisig"],
    source: BIP(174, "Partially Signed Bitcoin Transaction Format"),
  },
  {
    slug: "public-key",
    term: "Public key",
    definition:
      "The number derived from a private key that others use to check your signatures. Sharing it is safe: working backwards from it to the private key is not feasible.",
    see: ["private-key", "address", "ecdsa"],
    source: DEV_TX,
  },
  {
    slug: "pruned-node",
    term: "Pruned node",
    definition:
      "A full node that checks every block but deletes old block data afterwards, keeping recent blocks and the UTXO set. It verifies as much as any full node using a fraction of the disk space.",
    topic: "bitcoin-nodes",
    see: ["full-node", "utxo-set"],
    source: S("Bitcoin Core 0.11.0 release notes", "Bitcoin Core", "https://bitcoincore.org/en/releases/0.11.0/"),
  },
  {
    slug: "reorg",
    term: "Chain reorganisation",
    aka: ["reorg", "reorganization"],
    definition:
      "When nodes switch to a competing chain with more work, the blocks they drop are undone and their transactions go back to the mempool. One-block reorgs happen now and then, when two miners find blocks at almost the same time.",
    see: ["stale-block", "confirmation", "majority-attack"],
    source: WIKI("Chain_Reorganization", "Chain reorganization"),
  },
  {
    slug: "replace-by-fee",
    term: "Replace-by-fee",
    aka: ["RBF", "fee bump"],
    definition:
      "Replacing an unconfirmed transaction with a new version that pays a higher fee, so it confirms sooner. Since 2024, Bitcoin Core accepts replacements for any unconfirmed transaction by default.",
    topic: "bitcoin-transaction",
    see: ["cpfp", "fee-rate", "mempool"],
    source: OPTECH("replace-by-fee", "Replace-by-fee (RBF)"),
  },
  {
    slug: "routing-fee",
    term: "Routing fee",
    definition:
      "What a Lightning node charges to forward a payment: a small base fee plus a share of the amount, each set by the node. Small payments usually cost a few satoshis or less.",
    topic: "lightning-network",
    see: ["onion-routing", "htlc", "lightning-network"],
    source: BOLT("07-routing-gossip.md", "BOLT 7: P2P node and channel discovery"),
  },
  {
    slug: "satoshi",
    term: "Satoshi",
    aka: ["sat", "sats"],
    definition:
      "The smallest unit recorded on the blockchain: one hundred-millionth of a bitcoin. Named after Satoshi Nakamoto and often shortened to sat.",
    topic: "satoshi-unit",
    see: ["btc"],
    source: WIKI("Satoshi_(unit)", "Satoshi (unit)"),
  },
  {
    slug: "satoshi-nakamoto",
    term: "Satoshi Nakamoto",
    definition:
      "The pseudonymous creator of Bitcoin, who published the whitepaper in 2008 and the first software in 2009, then stepped away in 2011. Their identity has never been publicly proven.",
    topic: "satoshi-nakamoto",
    see: ["whitepaper", "genesis-block"],
    source: WIKI("Satoshi_Nakamoto", "Satoshi Nakamoto"),
  },
  {
    slug: "schnorr-signature",
    term: "Schnorr signature",
    definition:
      "A signature scheme added to Bitcoin with Taproot in 2021. The signatures are smaller and can be combined, so several signers can produce one signature that looks like any other.",
    see: ["ecdsa", "taproot", "multisig"],
    source: BIP(340, "Schnorr Signatures for secp256k1"),
  },
  {
    slug: "script",
    term: "Script",
    aka: ["Bitcoin Script"],
    definition:
      "Bitcoin's small programming language for spending conditions. It is deliberately limited, with no loops, so every node can check any script quickly and predictably.",
    see: ["locking-script", "multisig", "timelock"],
    source: WIKI("Script", "Script"),
  },
  {
    slug: "seed-phrase",
    term: "Seed phrase",
    aka: ["recovery phrase", "mnemonic", "12 words", "24 words", "BIP39"],
    definition:
      "Usually 12 or 24 words that encode your wallet's master secret. Anyone with the words can take the coins, so they belong on paper or metal, never in a photo or a cloud note.",
    see: ["hd-wallet", "passphrase", "self-custody"],
    source: BIP(39, "Mnemonic code for generating deterministic keys"),
  },
  {
    slug: "segwit",
    term: "SegWit",
    aka: ["Segregated Witness"],
    definition:
      "A 2017 upgrade that moved signature data into a separate witness section. It fixed transaction malleability, which Lightning needed, and raised capacity by counting witness data at a discount.",
    topic: "bitcoin-transaction",
    see: ["witness", "block-weight", "soft-fork"],
    source: BIP(141, "Segregated Witness"),
  },
  {
    slug: "self-custody",
    term: "Self-custody",
    aka: ["not your keys, not your coins"],
    definition:
      "Holding the keys to your own bitcoin instead of leaving them with an exchange or other company. Nobody can freeze your coins or lose them for you, but the backups are entirely your responsibility.",
    see: ["custodial-wallet", "seed-phrase", "hardware-wallet"],
    source: WIKI("Securing_your_wallet", "Securing your wallet"),
  },
  {
    slug: "sha-256",
    term: "SHA-256",
    definition:
      "The hash function at the core of Bitcoin, used for proof of work, block and transaction IDs, and parts of addresses. It always produces a 256-bit output.",
    topic: "sha-256",
    see: ["hash", "proof-of-work", "asic"],
    source: S("FIPS 180-4: Secure Hash Standard", "NIST", "https://csrc.nist.gov/pubs/fips/180-4/upd1/final"),
  },
  {
    slug: "silent-payments",
    term: "Silent payments",
    definition:
      "A way to share one reusable payment code while every payment to it lands at a different address that outsiders cannot link. Defined in BIP 352.",
    topic: "transaction-privacy",
    see: ["address-reuse", "address"],
    source: OPTECH("silent-payments", "Silent payments"),
  },
  {
    slug: "six-confirmations",
    term: "Six confirmations",
    definition:
      "A common rule of thumb for treating a large payment as final: after six blocks, about an hour, reversing it would take an attacker with a large share of all mining power. It is a convention, not a rule.",
    topic: "bitcoin-transaction",
    see: ["confirmation", "majority-attack"],
    source: WIKI("Confirmation", "Confirmation"),
  },
  {
    slug: "soft-fork",
    term: "Soft fork",
    definition:
      "A rule change that only tightens the rules, so blocks valid under the new rules are still valid to old nodes. SegWit and Taproot were soft forks, which let the network upgrade without splitting.",
    see: ["hard-fork", "bip", "consensus-rules"],
    source: WIKI("Softfork", "Softfork"),
  },
  {
    slug: "sound-money",
    term: "Sound money",
    definition:
      "Money whose supply is hard for anyone to expand, so it holds its value over time. Gold is the classic example; many bitcoiners argue Bitcoin is a better one.",
    topic: "sound-money",
    see: ["fiat-money", "inflation", "supply-cap"],
    source: S("Money: At the Centre of Transactions", "International Monetary Fund", "https://www.imf.org/en/Publications/fandd/issues/Series/Back-to-Basics/Money"),
  },
  {
    slug: "stale-block",
    term: "Stale block",
    aka: ["orphan block", "orphan"],
    definition:
      "A valid block that ended up off the main chain because a competing block at the same height won. Its transactions return to the mempool and its miner gets no reward.",
    see: ["reorg", "block"],
    source: DEV_CHAIN,
  },
  {
    slug: "submarine-swap",
    term: "Submarine swap",
    definition:
      "An exchange between on-chain bitcoin and Lightning bitcoin, made trustless by using the same payment hash on both sides, so neither party can take the other's coins.",
    see: ["htlc", "lightning-network", "preimage"],
    source: OPTECH("submarine-swaps", "Submarine swaps"),
  },
  {
    slug: "supply-cap",
    term: "Supply cap",
    aka: ["21 million"],
    definition:
      "The limit of just under 21 million bitcoin. It follows from the halving schedule: 210,000 blocks at 50 BTC, then 25, and so on, until the subsidy rounds down to zero around 2140.",
    topic: "supply-cap",
    see: ["halving", "block-subsidy"],
    source: SUPPLY,
  },
  {
    slug: "taproot",
    term: "Taproot",
    aka: ["bc1p", "P2TR"],
    definition:
      "A 2021 upgrade that lets complex spending conditions look like an ordinary single-signature payment when everyone agrees, and reveals only the condition actually used when they don't. Taproot addresses start with bc1p.",
    topic: "bitcoin-transaction",
    see: ["schnorr-signature", "soft-fork", "multisig"],
    source: BIP(341, "Taproot: SegWit version 1 spending rules"),
  },
  {
    slug: "target",
    term: "Target",
    definition:
      "The number a block header's hash must be below to count. A lower target means fewer valid hashes, so more guesses on average; difficulty is the same idea expressed the other way round.",
    topic: "proof-of-work",
    see: ["difficulty", "nonce", "block-header"],
    source: WIKI("Target", "Target"),
  },
  {
    slug: "testnet",
    term: "Testnet",
    aka: ["signet", "regtest"],
    definition:
      "A separate Bitcoin network whose coins have no value, used to test software. Signet is a newer test network where blocks are signed by a coordinator, so it behaves more predictably.",
    see: ["bitcoin-core"],
    source: WIKI("Testnet", "Testnet"),
  },
  {
    slug: "timelock",
    term: "Timelock",
    aka: ["locktime", "CLTV", "CSV"],
    definition:
      "A condition that stops coins being spent until a certain block height or time. It can be absolute (until block 900,000) or relative (until 144 blocks after confirmation). Lightning relies on both.",
    see: ["htlc", "force-close", "script"],
    source: OPTECH("timelocks", "Timelocks"),
  },
  {
    slug: "transaction",
    term: "Transaction",
    definition:
      "A signed message that spends earlier outputs and creates new ones. It is broadcast to the network, waits in mempools, and becomes harder to reverse with every confirmation.",
    topic: "bitcoin-transaction",
    see: ["input", "output", "confirmation"],
    source: DEV_TX,
  },
  {
    slug: "transaction-fee",
    term: "Transaction fee",
    aka: ["miner fee", "network fee"],
    definition:
      "The difference between what a transaction's inputs hold and what its outputs pay out. The miner who includes it keeps the fee. Nobody sets the price: it rises and falls with demand for block space.",
    topic: "bitcoin-transaction",
    see: ["fee-rate", "block-reward", "mempool"],
    source: DEV_TX,
  },
  {
    slug: "txid",
    term: "Transaction ID",
    aka: ["txid", "transaction hash"],
    definition:
      "The hash that identifies a transaction, which block explorers use to look it up. Sharing it lets someone check a payment, but it also shows them the amounts and addresses involved.",
    see: ["transaction", "hash", "block-explorer"],
    source: REF_TX,
  },
  {
    slug: "utxo",
    term: "UTXO",
    aka: ["unspent transaction output", "coin"],
    definition:
      "Unspent transaction output: one chunk of bitcoin waiting to be spent. Your balance is the sum of the UTXOs your keys can unlock.",
    topic: "utxos",
    see: ["utxo-set", "input", "output"],
    source: DEV_TX,
  },
  {
    slug: "utxo-set",
    term: "UTXO set",
    definition:
      "The list of every unspent output, which full nodes keep so they can check new transactions quickly. A transaction is valid only if each of its inputs points to an entry in it.",
    topic: "utxos",
    see: ["utxo", "full-node", "pruned-node"],
    source: DEV_CHAIN,
  },
  {
    slug: "virtual-byte",
    term: "Virtual byte",
    aka: ["vbyte", "vB", "vsize"],
    definition:
      "The unit fees are priced in since SegWit: a transaction's weight divided by four. A simple payment is around 140 vB, so at 10 sat/vB it costs about 1,400 satoshis.",
    see: ["fee-rate", "block-weight", "segwit"],
    source: BIP(141, "Segregated Witness"),
  },
  {
    slug: "wallet",
    term: "Wallet",
    definition:
      "Software or a device that holds your keys, tracks your coins, and builds and signs transactions. It doesn't hold bitcoin itself: the coins are on the blockchain, and the wallet holds the keys that can spend them.",
    see: ["private-key", "seed-phrase", "hardware-wallet"],
    source: DEV_WALLETS,
  },
  {
    slug: "watchtower",
    term: "Watchtower",
    definition:
      "A service that watches the blockchain while you're offline and punishes a Lightning channel partner who tries to close the channel with an out-of-date balance.",
    topic: "lightning-channels",
    see: ["force-close", "payment-channel"],
    source: OPTECH("watchtowers", "Watchtowers"),
  },
  {
    slug: "whitepaper",
    term: "Whitepaper",
    aka: ["Bitcoin whitepaper"],
    definition:
      "“Bitcoin: A Peer-to-Peer Electronic Cash System”, the nine-page paper Satoshi Nakamoto sent to a cryptography mailing list on 31 October 2008.",
    topic: "what-is-bitcoin",
    see: ["satoshi-nakamoto", "proof-of-work"],
    source: WHITEPAPER,
  },
  {
    slug: "witness",
    term: "Witness",
    definition:
      "The part of a SegWit transaction that holds signatures and other unlocking data. It is kept separate from the rest so it doesn't change the transaction ID.",
    see: ["segwit", "input", "txid"],
    source: BIP(141, "Segregated Witness"),
  },
];
