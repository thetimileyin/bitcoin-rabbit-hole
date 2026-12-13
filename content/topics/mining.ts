import type { Topic } from "../types";

const DEV_MINING = {
  title: "Bitcoin Developer Guide: Mining",
  publisher: "developer.bitcoin.org",
  url: "https://developer.bitcoin.org/devguide/mining.html",
};
const WHITEPAPER = {
  title: "Bitcoin: A Peer-to-Peer Electronic Cash System",
  publisher: "Satoshi Nakamoto, 2008",
  url: "https://bitcoin.org/bitcoin.pdf",
};

export const mining: Topic[] = [
  {
    id: "t05",
    slug: "bitcoin-mining",
    title: "What is Bitcoin Mining?",
    shortTitle: "Mining",
    category: "mining",
    shortDescription:
      "The competition to add the next block to the blockchain, paid for with new bitcoin and fees.",
    introduction:
      "Mining is how new blocks are added to Bitcoin's history. Miners bundle waiting transactions into a candidate block, then race to find proof of work for it. The winner is paid in newly issued bitcoin plus the fees of every transaction they included.",
    image: {
      figure: "mining-loop",
      alt: "Cycle diagram: collect transactions, build a block header, hash it, check against the target, broadcast the block.",
      size: "wide",
    },
    content: [
      { type: "p", text: "The name is a metaphor. Like gold, new bitcoin comes into circulation only by spending real resources, in this case electricity and specialised hardware. Unlike gold, the schedule is fixed in advance: about every ten minutes, one block, with a reward that halves every 210,000 blocks." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "Imagine a lottery drawn about every ten minutes. Each ticket costs a little electricity, and miners buy trillions of tickets a second with machines built for nothing else. The winner gets to add the next page to the ledger, and is paid for it." },
      { type: "p", text: "The lottery is the point. Because winning costs real resources, nobody can cheaply take over the ledger. Because anyone can buy tickets, nobody needs permission to take part." },
      { type: "h", text: "One round of mining" },
      { type: "list", ordered: true, items: [
        "Pick transactions from the queue of unconfirmed ones, usually those paying the highest fee per byte.",
        "Build a {{block-header|block header}}: a summary that includes the previous block's hash and a fingerprint of the chosen transactions.",
        "Hash that header with [[sha-256|SHA-256]], again and again, changing a number called the {{nonce|nonce}} each time.",
        "Stop when a hash falls below the network's target. Then broadcast the block so [[bitcoin-nodes|nodes]] can verify it.",
      ] },
      { type: "p", text: "Step 3 is where nearly all the energy goes. There is no shortcut: the only way to find a valid hash is to try enormous numbers of them. How many are tried across the network is the [[hash-rate|hash rate]], and how hard the target is to hit is the [[mining-difficulty|difficulty]]." },
      { type: "h", text: "The reward" },
      { type: "p", text: "The first transaction in every block is the {{coinbase-transaction|coinbase}} transaction, which pays the miner. Since the April 2024 {{halving|halving}} the new-coin part, called the {{block-subsidy|subsidy}}, has been 3.125 BTC per block. Fees are the other part, and as the subsidy shrinks toward zero around 2140, fees are expected to become miners' main income. This schedule is what produces the [[supply-cap|supply cap]]." },
      { type: "h", text: "A worked example" },
      { type: "p", text: "Say a miner wins a block. Its coinbase transaction pays it 3.125 new bitcoin, plus the fees of every transaction in the block. Fees vary with demand: usually a small fraction of a bitcoin in total, and more when the network is busy." },
      { type: "p", text: "The new coins can't be spent straight away. The rules make the miner wait 100 blocks, roughly 17 hours, in case the block is replaced by a competing one. Because a single miner might go months without winning at all, most join [[mining-pools|mining pools]] and share rewards in proportion to their work." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“Miners solve complicated maths problems.”** Not really. They make huge numbers of guesses, hashing the same header with a different number each time. It is hard because it is luck, not cleverness.",
        "**“Miners control Bitcoin.”** Miners choose which valid transactions go into their blocks and in what order. They can't change the rules, create extra coins or spend anyone else's bitcoin, because nodes would reject the block.",
        "**“Mining stops when all 21 million are issued.”** Miners will still collect transaction fees, which are expected to become their main income as the subsidy shrinks.",
        "**“You can mine on a laptop.”** You can, but specialised chips are millions of times faster, so a laptop would earn far less than its electricity costs.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Your fee buys priority.** Miners usually pick the transactions paying the most per byte, so when the network is busy, a higher fee confirms sooner.",
        "**Confirmations measure work on top of your payment.** Each new block after yours makes reversing it more expensive.",
        "**You don't need to mine to own bitcoin.** Almost everyone gets bitcoin by buying it or being paid in it.",
      ] },
      { type: "p", text: "Mining uses a lot of electricity. That cost is what secures the ledger: rewriting history would mean redoing the work. Whether it is worth the energy, and where that energy comes from, is one of the most argued-about questions in Bitcoin." },
    ],
    tldr: [
      "Mining adds new blocks to Bitcoin's ledger, about one every ten minutes.",
      "Miners hash a block header over and over, making trillions of guesses a second until one falls below the network's target. There is no shortcut.",
      "The winner is paid in new bitcoin, 3.125 BTC a block since 2024, plus the fees in that block. The new-coin part halves every 210,000 blocks.",
      "Miners can choose and order transactions but can't break the rules: nodes reject any block that does.",
      "All that work is what makes rewriting Bitcoin's history impractically expensive.",
    ],
    interestingFact: {
      text: "The first blocks in 2009 were mined on ordinary laptop and desktop processors. Chips built only for Bitcoin mining ({{asic|ASICs}}) began shipping in 2013 and now do essentially all of it.",
    },
    difficultyLevel: "Starter",
    sources: [
      DEV_MINING,
      WHITEPAPER,
      { title: "Controlled supply", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Controlled_supply" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t06",
    slug: "proof-of-work",
    title: "What is Proof of Work?",
    shortTitle: "Proof of Work",
    category: "mining",
    shortDescription:
      "A puzzle that is expensive to solve but cheap to check, used to decide who writes the next block.",
    introduction:
      "Proof of work is evidence that someone spent real effort. In Bitcoin it is a hash that happens to fall below a target number. Finding one takes trillions of guesses, but anyone can check it with a single calculation.",
    image: {
      figure: "pow-miner",
      alt: "Interactive demonstration: change a nonce and hash a message until the result starts with enough zeros.",
      size: "wide",
    },
    content: [
      { type: "p", text: "A good proof of work has one key property: it is *asymmetric*. Producing it is hard, and verifying it is trivial. That lets thousands of [[bitcoin-nodes|nodes]] check a miner's work instantly, without trusting the miner." },
      { type: "h", text: "How the puzzle works" },
      { type: "p", text: "A [[sha-256|SHA-256]] hash looks random. Change one character of the input and the output changes completely. So there is no clever way to find an input whose hash starts with many zeros. You can only keep trying. Each extra zero in hexadecimal makes the search 16 times longer on average. Try it in the demonstration above." },
      { type: "p", text: "In Bitcoin, the thing being hashed is an 80-byte {{block-header|block header}}, and the target is set by the [[mining-difficulty|difficulty]]. The miner changes the {{nonce|nonce}}, and other fields when the nonce runs out, until a hash comes in under the target." },
      { type: "figure", figure: "live-network", caption: "The real network, right now. Block data from mempool.space, refreshed every 30 seconds." },
      { type: "h", text: "Why it secures the ledger" },
      { type: "p", text: "Nodes follow the chain with the most accumulated work. To rewrite a past transaction, an attacker would have to redo the work for that block and every block since, then overtake the honest network. As blocks pile up on top of a transaction, that becomes impractical. This is why waiting for several {{confirmation|confirmations}} matters." },
      { type: "quote", text: "The proof-of-work also solves the problem of determining representation in majority decision making.", cite: "Bitcoin whitepaper, section 4", href: "https://bitcoin.org/bitcoin.pdf" },
      { type: "p", text: "Majority by computing power rather than by number of identities prevents one person creating thousands of fake participants. That is called a *Sybil attack*." },
    ],
    tldr: [
      "Proof of work is a puzzle that is hard to solve and trivial to check.",
      "In Bitcoin it means finding a hash of a block header that falls below a target. There is no shortcut, only trillions of guesses.",
      "Anyone can verify a winning hash with one calculation, so nodes never have to trust a miner.",
      "Nodes follow the chain with the most work, so rewriting history means redoing every block since, which becomes impractical.",
      "Counting computing power rather than identities stops anyone faking thousands of voters, a Sybil attack.",
    ],
    interestingFact: {
      text: "Bitcoin's proof of work builds on {{hashcash|Hashcash}}, proposed by Adam Back in 1997 as a way to make sending spam email costly.",
      source: { title: "Hashcash", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Hashcash" },
    },
    difficultyLevel: "Intermediate",
    sources: [
      WHITEPAPER,
      { title: "Block hashing algorithm", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Block_hashing_algorithm" },
      { title: "Hashcash", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Hashcash" },
      DEV_MINING,
    ],
    publishedStatus: "published",
  },
  {
    id: "t07",
    slug: "hash-rate",
    title: "What is Hash Rate?",
    shortTitle: "Hash Rate",
    category: "mining",
    shortDescription:
      "How many guesses per second the whole network makes while searching for the next block.",
    introduction:
      "Hash rate is the speed of mining: how many SHA-256 guesses are made each second. For a single machine it is a specification. For the whole Bitcoin network it is a constantly changing estimate, and a rough measure of how expensive the chain would be to attack.",
    image: {
      figure: "hashrate-scale",
      alt: "Hash rate units from one hash a second to zettahashes. Tap a unit to see how long it would take to match one second of the whole network.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Each attempt in [[proof-of-work|proof of work]] is one *hash*: a double [[sha-256|SHA-256]] of a {{block-header|block header}}. Hash rate counts those attempts. Because the numbers are huge, they are written with metric prefixes: kilo, mega, giga, tera, peta and exa. Today the network total is measured in exahashes per second, billions of billions of guesses." },
      { type: "h", text: "Nobody measures it directly" },
      { type: "p", text: "Miners don't report their speed to anyone. The network's hash rate is *inferred*: if blocks are arriving faster than every ten minutes at the current difficulty, more hashing must be happening. That is why different charts show slightly different numbers, and why short-term jumps are often just luck." },
      { type: "h", text: "Why it matters" },
      { type: "list", items: [
        "**Security.** To rewrite recent history, an attacker would need hash rate comparable to the rest of the network combined.",
        "**Difficulty.** Rising hash rate pushes the [[mining-difficulty|difficulty]] up at the next adjustment, so blocks keep arriving about every ten minutes.",
        "**Concentration.** Hash rate is often grouped by [[mining-pools|mining pool]], which shows who coordinates block building.",
      ] },
    ],
    tldr: [
      "Hash rate is how many guesses per second miners make while searching for the next block.",
      "The whole network now makes billions of billions of guesses a second, measured in exahashes.",
      "Nobody reports it: it is estimated from how fast blocks arrive at the current difficulty, so charts differ and short jumps are often luck.",
      "More hash rate makes an attack more expensive, and pushes difficulty up at the next adjustment.",
    ],
    interestingFact: {
      text: "More hash rate does not mean faster blocks for long. Within about two weeks, the difficulty adjusts and the pace returns to roughly one block every ten minutes.",
    },
    difficultyLevel: "Intermediate",
    sources: [
      { title: "Hash per second", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Hash_per_second" },
      DEV_MINING,
      { title: "Difficulty", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Difficulty" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t08",
    slug: "mining-difficulty",
    title: "What is Mining Difficulty?",
    shortTitle: "Difficulty",
    category: "mining",
    shortDescription:
      "A self-adjusting setting that keeps new blocks arriving about every ten minutes, however much mining there is.",
    introduction:
      "Difficulty is how hard it is to find a valid block. Every 2,016 blocks, roughly two weeks, every {{node|node}} recalculates it from how quickly those blocks arrived. If blocks came too fast, the puzzle gets harder. If they came too slowly, it gets easier.",
    image: {
      figure: "difficulty-epochs",
      alt: "Chart of difficulty stepping up and down at the end of each 2,016-block period, tracking changing hash rate.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Without this feedback loop, Bitcoin's schedule would drift. Add more miners and blocks would come faster, issuing coins early. Lose miners and the network would slow to a crawl. The difficulty adjustment ties the pace of blocks to the clock instead of to [[hash-rate|hash rate]]." },
      { type: "h", text: "The arithmetic" },
      { type: "p", text: "The network expects 2,016 blocks to take 20,160 minutes (two weeks). At each adjustment, nodes compare the actual time with that expectation and scale the target in proportion. Taking 10 days instead of 14 makes the next period about 40% harder." },
      { type: "list", items: [
        "The change is limited to a factor of four in either direction per adjustment, to limit sudden swings.",
        "Every node calculates the new difficulty for itself from block timestamps. No one announces it.",
        "*Difficulty* is a friendlier way of expressing the *target*, the number a block hash must fall below. Higher difficulty means a lower target.",
      ] },
      { type: "figure", figure: "retarget-sim", caption: "Change how much mining there is, then run a 2,016-block period and watch the network adjust. A simplified model: real block times also vary at random." },
      { type: "p", text: "The first block, the [[genesis-block|genesis block]], was mined at difficulty 1, the lowest the protocol allows. Every later difficulty is measured relative to that starting point." },
    ],
    tldr: [
      "Difficulty sets how hard it is to find a block, so blocks keep arriving about every ten minutes.",
      "Every 2,016 blocks, about two weeks, each node recalculates it from how long those blocks took.",
      "Blocks too fast and it gets harder; too slow and it gets easier. Ten days instead of fourteen makes it about 40% harder.",
      "Each change is capped at a factor of four, and no one announces it: every node works it out for itself.",
    ],
    interestingFact: {
      text: "The ten-minute block time is a trade-off. Shorter intervals would mean more competing blocks found at the same time, wasting work; longer ones would mean slower {{confirmation|confirmations}}.",
    },
    difficultyLevel: "Intermediate",
    sources: [
      { title: "Difficulty", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Difficulty" },
      { title: "Bitcoin Developer Reference: Block Chain", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/reference/block_chain.html" },
      WHITEPAPER,
    ],
    publishedStatus: "published",
  },
  {
    id: "t09",
    slug: "mining-pools",
    title: "What are Mining Pools?",
    shortTitle: "Mining Pools",
    category: "mining",
    shortDescription:
      "Groups of miners who combine their hash rate and share the rewards, trading the jackpot for a steady income.",
    introduction:
      "Finding a block alone is like winning a lottery: rare and unpredictable. A mining pool combines many miners' hash rate, finds blocks far more often, and pays each member in proportion to the work they contributed.",
    image: {
      figure: "pool-shares",
      alt: "Six miners send shares to a pool. Find a block to see whose share wins, and how the reward is split by shares.",
      size: "inset",
    },
    content: [
      { type: "p", text: "A pool can't see how many hashes you tried, so it sets an easier target of its own. Hashes that meet the pool's easy target but not the network's real target are called *shares*. They are worthless as blocks, but they prove you are working. Count someone's shares and you know their share of the work." },
      { type: "h", text: "How payouts work" },
      { type: "list", items: [
        "**Pay per share (PPS).** The pool pays a fixed amount for each share and absorbs the luck itself.",
        "**Pay per last N shares (PPLNS).** Only blocks actually found are paid out, split across the most recent shares.",
        "**FPPS.** Like PPS, but transaction fees are shared as well as the {{block-subsidy|subsidy}}.",
      ] },
      { type: "h", text: "Who chooses what goes in a block?" },
      { type: "p", text: "In most pools today, the pool operator assembles the block template, choosing which [[bitcoin-transaction|transactions]] go in, and members simply hash it. That makes pools an important point of coordination. Newer protocols such as Stratum V2 let individual miners build their own templates." },
      { type: "p", text: "Pools still cannot change the rules. [[bitcoin-nodes|Nodes]] verify every block a pool produces and reject invalid ones, however much hash rate is behind them." },
    ],
    tldr: [
      "Mining alone is a lottery. A pool combines many miners so blocks are found often and rewards arrive steadily.",
      "Members prove their work with shares: hashes that meet the pool's easier target but not the network's.",
      "Payout schemes differ in who carries the luck: PPS pays per share, PPLNS pays only when the pool finds blocks.",
      "Most pool operators choose which transactions go in a block, which makes pools a point of coordination.",
      "Pools still can't change the rules: nodes reject invalid blocks however much hash rate is behind them.",
    ],
    interestingFact: {
      text: "By the end of 2010, a machine doing a million hashes a second could expect to wait almost two years to find a block on its own. Pools appeared around then, including one run by a developer known as Slush. Its payout method is still called “the slush approach”.",
      source: { title: "Pooled mining", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Pooled_mining" },
    },
    difficultyLevel: "Intermediate",
    sources: [
      { title: "Pooled mining", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Pooled_mining" },
      DEV_MINING,
      { title: "Stratum V2", publisher: "stratumprotocol.org", url: "https://stratumprotocol.org/" },
    ],
    publishedStatus: "published",
  },
];
