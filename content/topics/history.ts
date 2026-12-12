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
      { type: "h", text: "Odd details" },
      { type: "list", items: [
        "Its 50 BTC reward can never be spent. Because of a quirk in how the original code handled the genesis block, those coins were never added to the database of spendable outputs.",
        "There is no previous block, so its “previous hash” field is all zeros.",
        "The next block, block 1, is timestamped 9 January 2009, six days later. Why the gap exists is unknown.",
        "Its [[mining-difficulty|difficulty]] was 1, the lowest possible.",
      ] },
      { type: "definition", term: "Block 0 hash", text: "000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f" },
      { type: "p", text: "Every block in the [[blockchain|blockchain]] since can be traced, hash by hash, back to this one." },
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
      { type: "figure", figure: "pizza-ledger", caption: "The deal as a receipt: 10,000 BTC for two large pizzas, 22 May 2010." },
      { type: "h", text: "Why it matters" },
      { type: "p", text: "Until then, bitcoin had been swapped for other currencies and traded among enthusiasts, but rarely spent on things. The pizza transaction showed bitcoin working as a means of payment: two strangers on the internet exchanging value with no bank involved." },
      { type: "p", text: "It is often told as a cautionary tale, given what 10,000 bitcoin was later worth. Laszlo has said he does not regret it. Someone had to spend bitcoin for it to become money, and he was also an important early contributor to mining software." },
      { type: "h", text: "Pizza in other units" },
      { type: "definition", term: "10,000 BTC", text: "= 1,000,000,000,000 satoshis (one trillion)" },
      { type: "p", text: "Today, small everyday purchases like this are what the [[lightning-network|Lightning Network]] was designed for, and they are usually priced in [[satoshi-unit|sats]] rather than bitcoin." },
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
