import type { Topic } from "../types";

export const history: Topic[] = [
  {
    id: "t24",
    slug: "genesis-block",
    title: "What was the Bitcoin Genesis Block?",
    shortTitle: "Genesis Block",
    category: "history",
    shortDescription:
      "Block 0, mined on 3 January 2009, with a newspaper headline about bank bailouts hidden inside.",
    introduction:
      "Every Bitcoin block points back to the one before it, except one. The genesis block, block 0, was mined by Satoshi Nakamoto on 3 January 2009. It is written into the software itself, and it carries a message that has become part of Bitcoin's identity.",
    image: {
      figure: "genesis-hex",
      alt: "The genesis block's coinbase data as raw hexadecimal bytes. Point at a byte, or use the arrow keys, to decode the hidden headline.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Miners can put arbitrary data in the {{coinbase-transaction|coinbase}} transaction, the transaction that pays them. In the genesis block, Satoshi used that space for a headline from that day's edition of *The Times* of London:" },
      { type: "quote", text: "The Times 03/Jan/2009 Chancellor on brink of second bailout for banks", cite: "Coinbase data of block 0", href: "https://en.bitcoin.it/wiki/Genesis_block" },
      { type: "p", text: "The headline does two jobs. It proves the block could not have been mined before that date, a timestamp nobody can fake. And it points, deliberately or not, at the banking crisis that Bitcoin's design responds to. See [[fiat-money|fiat money]]." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "If the [[blockchain|blockchain]] is a notebook where every page points back to the page before, the genesis block is the first page. It has nothing to point back to, so it is printed into the software itself. Every copy of Bitcoin starts from that same page, which is how thousands of computers agree on where the history begins." },
      { type: "h", text: "What's inside" },
      { type: "list", items: [
        "**One transaction:** the coinbase, paying 50 BTC to an address presumed to be Satoshi's.",
        "**A timestamp:** 3 January 2009, 18:15 UTC.",
        "**A “previous block” field of all zeros,** because there is no block before it.",
        "**The headline,** hidden in the coinbase data where nobody would see it without looking.",
      ] },
      { type: "definition", term: "Block 0 hash", text: "000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f" },
      { type: "h", text: "Odd details" },
      { type: "list", items: [
        "Its 50 BTC reward can never be spent. Because of a quirk in how the original code handled the genesis block, those coins were never added to the database of spendable outputs.",
        "The next block, block 1, is timestamped 9 January 2009, six days later. Why the gap exists is unknown.",
        "Its [[mining-difficulty|difficulty]] was 1, the lowest possible.",
      ] },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“Satoshi gave themselves a huge head start in block 0.”** The genesis block paid 50 BTC, like every block of that era, and those coins can't be spent.",
        "**“We know what the headline meant.”** Satoshi never explained it. It works as a timestamp either way, and most people read it as a comment on bank bailouts.",
        "**“The genesis block could be changed.”** Software with a different first block would simply be a different network that nobody else follows.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**You can see it yourself.** Search for block 0 on any {{block-explorer|block explorer}} to read the hash and the headline.",
        "**It anchors every payment you make.** Every block your transactions land in can be traced, hash by hash, back to this one.",
        "**It is a reminder of why Bitcoin exists.** A system with no central issuer, launched in the middle of a banking crisis.",
      ] },
    ],
    tldr: [
      "The genesis block, block 0, is the first block of Bitcoin, mined by Satoshi Nakamoto on 3 January 2009.",
      "It is written into the software, so every node starts from the same first page of history.",
      "It carries a Times headline about a second bank bailout: proof of the date, and a hint at what Bitcoin was responding to.",
      "Its 50 BTC reward can never be spent, because of a quirk in the original code.",
    ],
    interestingFact: {
      text: "People still send small amounts of bitcoin to the genesis block's address as a tribute. Like the original 50 BTC, many of those coins are unlikely ever to move.",
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Genesis block", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Genesis_block" },
      { title: "Bitcoin Developer Reference: Block Chain", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/reference/block_chain.html" },
      { title: "The complete writings of Satoshi Nakamoto", publisher: "Satoshi Nakamoto Institute", url: "https://satoshi.nakamotoinstitute.org/" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t25",
    slug: "pizza-transaction",
    title: "What was the Bitcoin Pizza Transaction?",
    shortTitle: "Bitcoin Pizza",
    category: "history",
    shortDescription:
      "On 22 May 2010, 10,000 bitcoin bought two pizzas: the first widely known purchase of real goods with bitcoin.",
    introduction:
      "In May 2010, a programmer in Florida named Laszlo Hanyecz offered 10,000 bitcoin on a forum to anyone who would get him two pizzas. Someone did. It is remembered as the first well-known exchange of bitcoin for real-world goods, and its anniversary, 22 May, is now Bitcoin Pizza Day.",
    image: {
      figure: "pizza-plaque",
      alt: "The plaque inside a Jacksonville Papa John's that marks 22 May 2010 as the day of the first Bitcoin purchase.",
    },
    content: [
      { type: "p", text: "Laszlo posted his offer on the Bitcointalk forum on 18 May 2010. A few days later, a forum user ordered two pizzas from a chain restaurant to be delivered to Laszlo's home, and received the 10,000 BTC in return. At the time, that was roughly $40." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "Before this, bitcoin was mostly something enthusiasts mined, traded and talked about. Laszlo wanted to see whether it could buy something real. He couldn't pay the restaurant in bitcoin, so he paid a stranger who would pay the restaurant for him. That small workaround showed bitcoin could work as money between people who had never met." },
      { type: "timeline", events: [
        { date: "18 May 2010", text: "Laszlo offers 10,000 BTC on Bitcointalk for two large pizzas." },
        { date: "22 May 2010", text: "A forum user orders the pizzas to Laszlo's home in Florida and is paid the 10,000 BTC." },
        { date: "Since then", text: "22 May is celebrated as Bitcoin Pizza Day." },
      ] },
      { type: "figure", figure: "pizza-ledger", caption: "The deal as a receipt: 10,000 BTC for two large pizzas, 22 May 2010." },
      { type: "h", text: "Why it matters" },
      { type: "p", text: "Until then, bitcoin had been swapped for other currencies and traded among enthusiasts, but rarely spent on things. The pizza transaction showed bitcoin working as a means of payment: two strangers on the internet exchanging value with no bank involved." },
      { type: "p", text: "It is often told as a cautionary tale, given what 10,000 bitcoin was later worth. Laszlo has said he does not regret it. Someone had to spend bitcoin for it to become money, and he was also an important early contributor to mining software." },
      { type: "h", text: "Pizza in other units" },
      { type: "definition", term: "10,000 BTC", text: "= 1,000,000,000,000 satoshis (one trillion)" },
      { type: "p", text: "That is 5,000 BTC a pizza, or about $20 each at the time. Today, small everyday purchases like this are what the [[lightning-network|Lightning Network]] was designed for, and they are usually priced in [[satoshi-unit|sats]] rather than bitcoin." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“It was the first bitcoin transaction.”** The first payment between two people was Satoshi sending 10 bitcoin to Hal Finney in January 2009.",
        "**“It was the first time bitcoin had a price.”** Early sites were already quoting exchange rates in 2009. The pizza deal was the first famous purchase of goods.",
        "**“Laszlo threw away a fortune.”** At the time it was about $40 of a currency almost nobody used. Its later value was impossible to know.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Money only works if people spend it.** Holding and spending both play a part.",
        "**Paying with bitcoin is much easier now.** Lightning wallets can pay a shop in seconds, often for a fee of a few sats.",
        "**Think in sats.** A pizza priced at 30,000 sats is easier to read than one priced at 0.0003 BTC.",
      ] },
    ],
    tldr: [
      "On 22 May 2010, Laszlo Hanyecz paid 10,000 bitcoin for two pizzas, then worth about $40.",
      "It is the first well-known purchase of real-world goods with bitcoin, and 22 May is now Bitcoin Pizza Day.",
      "It showed two strangers could swap value online with no bank in between.",
      "It wasn't the first bitcoin transaction: Satoshi sent 10 bitcoin to Hal Finney in January 2009.",
    ],
    interestingFact: {
      text: "The original forum thread, “Pizza for bitcoins?”, is still online, including the replies from people trying to work out how to pay for pizza delivery across countries.",
      source: { title: "Pizza for bitcoins?", publisher: "Bitcointalk, 2010", url: "https://bitcointalk.org/index.php?topic=137.0" },
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Pizza for bitcoins?", publisher: "Bitcointalk, 2010", url: "https://bitcointalk.org/index.php?topic=137.0" },
      { title: "Laszlo Hanyecz", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Laszlo_Hanyecz" },
    ],
    publishedStatus: "published",
  },
];
