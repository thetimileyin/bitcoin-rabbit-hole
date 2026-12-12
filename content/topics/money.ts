import type { Topic } from "../types";

export const money: Topic[] = [
  {
    id: "t10",
    slug: "fiat-money",
    title: "What is Fiat Money?",
    shortTitle: "Fiat Money",
    category: "money",
    shortDescription:
      "Money that has value because a government declares it legal tender, not because it can be swapped for gold.",
    introduction:
      "Fiat money is currency backed by government decree rather than by a commodity. Dollars, euros and pounds are all fiat. Their value rests on law, on the institutions that manage them, and on people's confidence that others will keep accepting them.",
    image: {
      figure: "note-promise",
      alt: "A 1922 US gold certificate, payable in gold coin on demand, beside a modern Federal Reserve note, which is simply legal tender.",
    },
    content: [
      { type: "p", text: "*Fiat* is Latin for “let it be done”. For most of modern history, banknotes were promises: a note could in principle be exchanged for a set amount of gold or silver. Fiat money drops that promise. A central bank manages the money supply directly, aiming for goals such as stable prices and employment." },
      { type: "h", text: "How the world got here" },
      { type: "timeline", events: [
        { date: "1944", text: "The Bretton Woods agreement pegs major currencies to the US dollar, and the dollar to gold at $35 an ounce." },
        { date: "15 Aug 1971", text: "President Nixon suspends the dollar's convertibility into gold for foreign governments." },
        { date: "1973", text: "Major currencies move to floating exchange rates. The world's money is now fiat." },
      ] },
      { type: "h", text: "The trade-off" },
      { type: "compare", columns: [
        { title: "What supporters point to", points: [
          "Central banks can respond to crises, for example by lending when credit markets freeze.",
          "The money supply can grow with the economy.",
          "No need to mine, store or move a physical commodity.",
        ] },
        { title: "What critics point to", points: [
          "Purchasing power tends to fall over time through [[inflation|inflation]].",
          "Decisions about the money supply rest with a small number of institutions.",
          "Some countries have experienced severe currency crises.",
        ] },
      ] },
      { type: "p", text: "Bitcoin was designed as an alternative with no central issuer and a fixed issuance schedule. Whether that is better money is the subject of the [[sound-money|sound money]] debate." },
    ],
    interestingFact: {
      text: "Satoshi left a newspaper headline about a bank bailout inside Bitcoin's very first block, a clear hint at what the project was reacting to.",
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Nixon Ends Convertibility of US Dollars to Gold", publisher: "Federal Reserve History", url: "https://www.federalreservehistory.org/essays/gold-convertibility-ends" },
      { title: "Creation of the Bretton Woods System", publisher: "Federal Reserve History", url: "https://www.federalreservehistory.org/essays/bretton-woods-created" },
      { title: "Back to Basics: Money", publisher: "International Monetary Fund", url: "https://www.imf.org/en/Publications/fandd/issues/Series/Back-to-Basics/Money" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t11",
    slug: "inflation",
    title: "What is Inflation?",
    shortTitle: "Inflation",
    category: "money",
    shortDescription:
      "A general rise in prices, which means each unit of money buys a little less than before.",
    introduction:
      "Inflation is the rate at which prices across an economy rise. Seen from the other side, it is the rate at which money loses purchasing power. Small, steady inflation is an explicit goal of most central banks. Large, unpredictable inflation can wipe out savings.",
    image: {
      figure: "purchasing-power",
      alt: "Chart of the purchasing power of 100 units of money falling over 30 years at 2% and 5% annual inflation.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Statistics agencies measure inflation by tracking the price of a typical basket of goods and services. In the US that is the Consumer Price Index. Many central banks aim for about 2% a year. That sounds small, but it compounds: at 2%, prices double in about 35 years." },
      { type: "h", text: "What causes it" },
      { type: "p", text: "Economists disagree about the weights, but the usual explanations include rising demand, rising costs (such as energy), expectations of future inflation, and growth in the money supply relative to the goods and services available. Many people use “inflation” loosely to mean growth in the money supply itself. Economists usually keep the two ideas separate." },
      { type: "h", text: "Bitcoin's own inflation" },
      { type: "p", text: "Bitcoin also has inflation in the monetary sense: new coins are issued with every block. The difference is that the schedule is fixed and public. The new supply halves every 210,000 blocks, and since the 2024 {{halving|halving}} it has been under 1% a year. It will approach zero as Bitcoin nears its [[supply-cap|supply cap]]." },
      { type: "p", text: "That makes bitcoin's *supply* predictable. It does not make its *price* stable. Measured in dollars, bitcoin has been far more volatile than any major fiat currency." },
    ],
    interestingFact: {
      text: "The compounding rule of thumb: divide 70 by the annual inflation rate to estimate how many years it takes prices to double. At 2%, that is about 35 years. At 7%, about 10.",
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Back to Basics: Inflation", publisher: "International Monetary Fund", url: "https://www.imf.org/en/Publications/fandd/issues/Series/Back-to-Basics/Inflation" },
      { title: "Consumer Price Index", publisher: "US Bureau of Labor Statistics", url: "https://www.bls.gov/cpi/" },
      { title: "Controlled supply", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Controlled_supply" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t12",
    slug: "sound-money",
    title: "What is Sound Money?",
    shortTitle: "Sound Money",
    category: "money",
    shortDescription:
      "Money whose supply is hard to expand, so it holds its value over time. Many bitcoiners argue Bitcoin is exactly that.",
    introduction:
      "Sound money is an old idea: money should be hard to create, so that savings keep their value. It was once applied to gold-backed currency. Today it is one of the most common arguments for Bitcoin, and one of the most debated.",
    image: {
      figure: "supply-growth",
      alt: "How much new supply each money adds a year: gold about 1.7%, Bitcoin about 0.8% and falling to zero, and fiat with no fixed limit.",
    },
    content: [
      { type: "p", text: "The phrase was common in 19th-century debates over the gold standard. Its supporters argued that if nobody can easily create more money, nobody can quietly dilute everyone else's savings. Opponents argued that a fixed money supply makes economies rigid and recessions worse." },
      { type: "quote", text: "The root problem with conventional currency is all the trust that's required to make it work.", cite: "Satoshi Nakamoto, P2P Foundation forum, February 2009", href: "https://satoshi.nakamotoinstitute.org/posts/p2pfoundation/1/" },
      { type: "h", text: "Properties people usually mean" },
      { type: "compare", columns: [
        { title: "Gold", points: [
          "Scarce: new supply grows slowly and is costly to mine.",
          "Durable, and verifiable with some effort.",
          "Hard to divide, move and send across distances.",
        ] },
        { title: "Bitcoin", points: [
          "Scarce: a fixed [[supply-cap|cap]] and a public issuance schedule.",
          "Easy for any [[bitcoin-nodes|node]] to verify.",
          "Divisible into [[satoshi-unit|satoshis]] and sendable worldwide.",
        ] },
      ] },
      { type: "h", text: "The counter-arguments" },
      { type: "p", text: "Critics make several points. A currency whose price swings widely is hard to use for pricing goods or for debts. A money supply that cannot respond to crises may deepen them. And people may hoard a currency they expect to rise in value rather than spend it. Supporters reply that these are features of a young asset, or deliberate trade-offs. This remains a debate rather than a settled fact." },
      { type: "p", text: "Whatever you conclude, the debate is the best way into why Bitcoin exists. It sits on the other side of the argument from [[fiat-money|fiat money]]." },
    ],
    interestingFact: {
      text: "Satoshi's first public description of Bitcoin outside the cryptography mailing list was posted to the P2P Foundation forum, and it focused on money and trust rather than on technology.",
      source: { title: "Bitcoin open source implementation of P2P currency", publisher: "Satoshi Nakamoto Institute", url: "https://satoshi.nakamotoinstitute.org/posts/p2pfoundation/1/" },
    },
    difficultyLevel: "Intermediate",
    sources: [
      { title: "Bitcoin open source implementation of P2P currency", publisher: "Satoshi Nakamoto Institute", url: "https://satoshi.nakamotoinstitute.org/posts/p2pfoundation/1/" },
      { title: "Back to Basics: Money", publisher: "International Monetary Fund", url: "https://www.imf.org/en/Publications/fandd/issues/Series/Back-to-Basics/Money" },
      { title: "Creation of the Bretton Woods System", publisher: "Federal Reserve History", url: "https://www.federalreservehistory.org/essays/bretton-woods-created" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t13",
    slug: "supply-cap",
    title: "Why does Bitcoin have a supply cap?",
    shortTitle: "Supply Cap",
    category: "money",
    shortDescription:
      "New bitcoin is issued on a halving schedule that adds up to just under 21 million coins, ever.",
    introduction:
      "There will never be more than 21 million bitcoin. That number isn't stored anywhere as a limit. It falls out of a simple rule: the block reward started at 50 BTC and halves every 210,000 blocks, roughly every four years, until it reaches zero.",
    image: {
      figure: "supply-curve",
      alt: "Chart of total bitcoin supply rising steeply and flattening toward 21 million, with each halving marked.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Add up the series 210,000 × (50 + 25 + 12.5 + …) and you get 21 million. Because [[satoshi-unit|satoshis]] can't be split on-chain, each halving rounds down, so the true maximum is about 20,999,999.98 BTC. The chart above is calculated from the actual issuance rule, not drawn by hand." },
      { type: "figure", figure: "halving-scrubber", caption: "Drag through Bitcoin's whole issuance schedule. Rewards and totals are calculated from the protocol rule; dates after the last halving assume ten-minute blocks." },
      { type: "timeline", events: [
        { date: "2009", text: "Block reward: 50 BTC." },
        { date: "Nov 2012", text: "First halving, to 25 BTC." },
        { date: "Jul 2016", text: "Second halving, to 12.5 BTC." },
        { date: "May 2020", text: "Third halving, to 6.25 BTC." },
        { date: "Apr 2024", text: "Fourth halving at block 840,000, to 3.125 BTC." },
        { date: "~2140", text: "The subsidy rounds down to zero. After that, miners are paid only in fees." },
      ] },
      { type: "h", text: "Why a cap at all?" },
      { type: "p", text: "Satoshi never fully explained the number 21 million. The design goal is clear, though: issuance that is predictable and not up to anyone's judgement, the opposite of how [[fiat-money|fiat money]] is managed. Early issuance was fast to spread coins widely and reward early [[bitcoin-mining|miners]]. Later issuance shrinks so that fees take over." },
      { type: "h", text: "Could it change?" },
      { type: "p", text: "Technically, the rule is just code. In practice, raising the cap would need the economic majority of [[bitcoin-nodes|node]] operators to run software that accepts more coins, and everyone holding bitcoin has a strong reason to refuse. That social agreement, enforced by {{node|nodes}}, is what actually protects the cap." },
    ],
    interestingFact: {
      text: "The 50 BTC reward in the genesis block can never be spent, so arguably the usable maximum is 50 bitcoin lower still.",
      source: { title: "Genesis block", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Genesis_block" },
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Controlled supply", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Controlled_supply" },
      { title: "Bitcoin Developer Guide: Mining", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/devguide/mining.html" },
      { title: "Bitcoin: A Peer-to-Peer Electronic Cash System, section 6", publisher: "Satoshi Nakamoto, 2008", url: "https://bitcoin.org/bitcoin.pdf" },
    ],
    publishedStatus: "published",
  },
];
