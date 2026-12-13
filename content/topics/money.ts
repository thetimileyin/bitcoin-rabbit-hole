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
      { type: "h", text: "In plain English" },
      { type: "p", text: "A £20 note is a piece of polymer that costs pennies to print. It is worth £20 because the law says it settles debts, because the government accepts it for taxes, and because you trust the shop down the road to take it tomorrow. Take away that trust and the note is just a picture." },
      { type: "p", text: "Most of today's money isn't notes at all. It is numbers in bank accounts, and most of those numbers were created by commercial banks when they made loans. The central bank steers the whole system, mainly by setting interest rates." },
      { type: "h", text: "How the world got here" },
      { type: "timeline", events: [
        { date: "1944", text: "The Bretton Woods agreement pegs major currencies to the US dollar, and the dollar to gold at $35 an ounce." },
        { date: "15 Aug 1971", text: "President Nixon suspends the dollar's convertibility into gold for foreign governments." },
        { date: "1973", text: "Major currencies move to floating exchange rates. The world's money is now fiat." },
      ] },
      { type: "h", text: "A worked example" },
      { type: "p", text: "Say you keep £1,000 in cash for ten years while prices rise by 2% a year, the Bank of England's target. At the end you still have £1,000, but it buys what about £820 bought at the start. Nothing went wrong: that slow loss is what the system is designed to produce. It is also why people with savings are pushed to invest them rather than hold cash." },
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
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“Fiat money is backed by nothing.”** It isn't backed by a commodity, but it is backed by law, by taxes that must be paid in it, and by the institutions that manage it.",
        "**“Governments print all the money.”** In the UK, most money is bank deposits created by commercial banks when they lend.",
        "**“Fiat money is doomed to fail.”** Some fiat currencies have collapsed, and others have worked for decades. How they are managed matters more than the label.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Cash slowly loses value.** Even low, steady inflation shrinks what your savings can buy over the years.",
        "**Your money depends on institutions.** That is usually fine, and it is worth knowing who makes the decisions.",
        "**Bitcoin takes the opposite approach.** No central issuer and a fixed schedule. Whether that is better money is the [[sound-money|sound money]] debate.",
      ] },
    ],
    tldr: [
      "Fiat money, such as pounds, dollars and euros, is backed by law and trust rather than gold or silver.",
      "The world's major currencies became fiat in the early 1970s, when the dollar's link to gold ended.",
      "Central banks steer the money supply, mainly through interest rates, and commercial banks create most money when they lend.",
      "Prices usually rise a little every year, so cash slowly loses purchasing power. Bitcoin was built as an alternative with a fixed supply.",
    ],
    interestingFact: {
      text: "Satoshi left a newspaper headline about a bank bailout inside Bitcoin's very first block, a clear hint at what the project was reacting to.",
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Money creation in the modern economy", publisher: "Bank of England", url: "https://www.bankofengland.co.uk/quarterly-bulletin/2014/q1/money-creation-in-the-modern-economy" },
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
      alt: "What 100 of your money buys as prices rise. Choose a currency, an inflation rate and a number of years; the dashed line is the central bank's target.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Statistics agencies measure inflation by tracking the price of a typical basket of goods and services. In the UK and the US that is the Consumer Price Index. Many central banks aim for about 2% a year. That sounds small, but it compounds: at 2%, prices double in about 35 years." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "If a loaf of bread costs £1.40 this year and £1.47 next year, its price has risen 5%. Inflation is that same idea averaged across everything people typically buy. When inflation is 5%, your money buys about 5% less than it did a year ago, unless your income rises to keep up." },
      { type: "h", text: "What causes it" },
      { type: "p", text: "Economists disagree about the weights, but the usual explanations include rising demand, rising costs (such as energy), expectations of future inflation, and growth in the money supply relative to the goods and services available. Many people use “inflation” loosely to mean growth in the money supply itself. Economists usually keep the two ideas separate." },
      { type: "h", text: "How fast it adds up" },
      { type: "list", items: [
        "**2% a year:** prices double in about 35 years. This is what most central banks aim for.",
        "**7% a year:** prices double in about 10 years.",
        "**Hyperinflation:** in Zimbabwe in 2008 and Germany in 1923, prices rose so fast that people spent their wages the day they were paid.",
      ] },
      { type: "h", text: "Bitcoin's own inflation" },
      { type: "p", text: "Bitcoin also has inflation in the monetary sense: new coins are issued with every block. The difference is that the schedule is fixed and public. Since the 2024 {{halving|halving}}, about 450 new bitcoin are issued a day, under 1% of the supply a year. That rate halves every 210,000 blocks and will approach zero as Bitcoin nears its [[supply-cap|supply cap]]." },
      { type: "p", text: "That makes bitcoin's *supply* predictable. It does not make its *price* stable. Measured in pounds or dollars, bitcoin has been far more volatile than any major fiat currency." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“Inflation means everything gets dearer.”** It is an average. Some prices rise much faster, and some fall.",
        "**“Bitcoin has no inflation.”** It does: new coins are issued every block. The rate is low, falling and known years in advance.",
        "**“Bitcoin is a hedge against inflation.”** Over some long periods it has outpaced inflation, but over months its price can fall sharply while prices in shops rise.",
        "**“Falling prices are always good.”** Prices falling across a whole economy, deflation, can make people delay spending and make debts harder to repay.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Check real returns.** Interest of 4% while inflation runs at 3% leaves you about 1% better off, not 4%.",
        "**Cash loses value slowly.** Holding it for spending is fine, and holding lots of it for decades is costly.",
        "**Don't confuse a fixed supply with a fixed price.** Bitcoin's supply is predictable, but what it buys can swing widely.",
      ] },
    ],
    tldr: [
      "Inflation is the rate at which prices rise, which is the same as the rate at which money loses purchasing power.",
      "Most central banks aim for about 2% a year. It compounds: at 2%, prices double in about 35 years.",
      "Bitcoin also has inflation, from new coins issued every block, but the rate is fixed in advance and now under 1% a year.",
      "A predictable supply isn't a stable price: measured in pounds or dollars, bitcoin is far more volatile than major currencies.",
    ],
    interestingFact: {
      text: "The compounding rule of thumb: divide 70 by the annual inflation rate to estimate how many years it takes prices to double. At 2%, that is about 35 years. At 7%, about 10.",
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Inflation and the 2% target", publisher: "Bank of England", url: "https://www.bankofengland.co.uk/monetary-policy/inflation" },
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
      alt: "How much new supply each money adds a year: gold about 1.7%, Bitcoin about 0.8% now and halving towards zero, fiat with no fixed limit. Pick a year to compare.",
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
    tldr: [
      "Sound money is money that is hard to create, so savings hold their value over time.",
      "The idea comes from 19th century debates over the gold standard.",
      "Supporters argue Bitcoin fits: a fixed cap, a public schedule, easy to verify, divisible and sendable worldwide.",
      "Critics say volatile, fixed-supply money is hard to price in, can't respond to crises and encourages hoarding.",
      "It remains a debate rather than a settled fact, and the best way into why Bitcoin exists.",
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
      alt: "Total bitcoin supply, rising steeply and flattening towards 21 million, with today marked. Drag across it to read any year.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Add up the series 210,000 × (50 + 25 + 12.5 + …) and you get 21 million. Because [[satoshi-unit|satoshis]] can't be split on-chain, each halving rounds down, so the true maximum is about 20,999,999.98 BTC." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "Imagine a tap that started running fast in 2009 and is turned down by half every four years or so. It never quite closes until around 2140, but most of the water has already come out. Roughly 95% of all bitcoin that will ever exist has already been issued." },
      { type: "figure", figure: "halving-scrubber", caption: "Drag through Bitcoin's whole issuance schedule. Rewards and totals are calculated from the protocol rule; dates after the last halving assume ten-minute blocks." },
      { type: "timeline", events: [
        { date: "2009", text: "Block reward: 50 BTC." },
        { date: "Nov 2012", text: "First halving, to 25 BTC." },
        { date: "Jul 2016", text: "Second halving, to 12.5 BTC." },
        { date: "May 2020", text: "Third halving, to 6.25 BTC." },
        { date: "Apr 2024", text: "Fourth halving at block 840,000, to 3.125 BTC." },
        { date: "~2140", text: "The subsidy rounds down to zero. After that, miners are paid only in fees." },
      ] },
      { type: "h", text: "A worked example" },
      { type: "p", text: "In the first four years, 210,000 blocks at 50 BTC each issued 10.5 million bitcoin, half of everything there will ever be. The next 210,000 blocks issued 5.25 million, then 2.625 million, and so on. Each era adds half as much as the one before, which is why the total creeps toward 21 million but never passes it." },
      { type: "h", text: "Why a cap at all?" },
      { type: "p", text: "Satoshi never fully explained the number 21 million. The design goal is clear, though: issuance that is predictable and not up to anyone's judgement, the opposite of how [[fiat-money|fiat money]] is managed. Early issuance was fast to spread coins widely and reward early [[bitcoin-mining|miners]]. Later issuance shrinks so that fees take over." },
      { type: "h", text: "Could it change?" },
      { type: "p", text: "Technically, the rule is just code. In practice, raising the cap would need the economic majority of [[bitcoin-nodes|node]] operators to run software that accepts more coins, and everyone holding bitcoin has a strong reason to refuse. That social agreement, enforced by {{node|nodes}}, is what actually protects the cap." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“21 million is written into the code as a limit.”** It isn't stored anywhere. It is the sum of the reward schedule.",
        "**“When all bitcoin is mined, mining stops.”** Miners will still be paid in fees, and blocks will keep coming every ten minutes or so.",
        "**“There are 21 million bitcoin in use.”** Fewer are. Some coins are lost for good through forgotten keys, and estimates suggest that could be several million.",
        "**“A fixed supply means a rising price.”** Price also depends on demand, which can fall as well as rise.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Nobody can dilute your share.** Your sats will be the same fraction of the 21 million next year as this year.",
        "**You can check it yourself.** A [[bitcoin-nodes|node]] adds up every coin ever issued and rejects any block that pays out too much.",
        "**Lost coins are gone for good.** There is no way to reissue them, which is one more reason to back up your {{seed-phrase|seed phrase}}.",
      ] },
    ],
    tldr: [
      "There will never be more than 21 million bitcoin. The number comes from the reward schedule, not a stored limit.",
      "The block reward started at 50 BTC and halves every 210,000 blocks, roughly every four years. It has been 3.125 BTC since 2024.",
      "About 95% has already been issued, and the last fractions will trickle out until around 2140.",
      "Changing the cap would need node operators to accept new rules, and almost everyone holding bitcoin has a reason to refuse.",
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
