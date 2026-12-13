import type { Topic } from "../types";

const LN_PAPER = {
  title: "The Bitcoin Lightning Network: Scalable Off-Chain Instant Payments",
  publisher: "Joseph Poon and Thaddeus Dryja",
  url: "https://lightning.network/lightning-network-paper.pdf",
};
const BOLTS = {
  title: "BOLT: Basis of Lightning Technology specifications",
  publisher: "github.com/lightning/bolts",
  url: "https://github.com/lightning/bolts",
};

export const payments: Topic[] = [
  {
    id: "t21",
    slug: "lightning-network",
    title: "What is the Lightning Network?",
    shortTitle: "Lightning Network",
    category: "payments",
    shortDescription:
      "A network of payment channels on top of Bitcoin for instant, low-fee payments that don't each need a block.",
    introduction:
      "The Lightning Network lets people pay each other in bitcoin instantly, without waiting for a block and usually for a tiny fee. Payments move through a web of two-party channels. Only opening and closing a channel touches the blockchain.",
    image: {
      figure: "ln-route",
      alt: "Diagram of a payment routed from Alice through two intermediary nodes to Dave across existing channels.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Bitcoin's base layer handles a limited number of [[bitcoin-transaction|transactions]] per block, and each one waits for a miner. That suits settlement but not buying a coffee. Lightning moves the frequent, small payments off the chain and uses the chain as a court of last resort." },
      { type: "h", text: "How a payment finds its way" },
      { type: "p", text: "You don't need a channel with everyone you pay. If you have a channel with Bob, Bob has one with Carol, and Carol has one with Dave, you can pay Dave through them. Each hop is secured by the same hash lock, so either the whole payment completes or none of it does. Intermediaries can't take the money in the middle." },
      { type: "list", items: [
        "**Channels** hold the funds. See [[lightning-channels|Lightning channels]].",
        "**Invoices** say what to pay and to whom. See [[lightning-invoice|Lightning invoices]].",
        "**Onion routing** means each hop knows only the previous and next hop, not the sender and the final recipient.",
      ] },
      { type: "figure", figure: "ln-router", caption: "Send a payment to Dave across real-looking channels. Each routing node charges 1 sat plus 0.1% of what it forwards. Balances are illustrative." },
      { type: "h", text: "The trade-offs" },
      { type: "p", text: "Lightning needs online {{node|nodes}}, enough liquidity on each side of every channel, and routes that can carry the amount. Large payments are harder to route than small ones. Many people use custodial Lightning wallets for convenience, which brings back a trusted third party. Lightning is best understood as an extra layer for payments, not a replacement for on-chain bitcoin." },
    ],
    tldr: [
      "Lightning is a layer on top of Bitcoin for instant payments with tiny fees.",
      "Payments move through two-party channels. Only opening and closing a channel touches the blockchain.",
      "You can pay anyone reachable through a chain of channels. A hash lock means the whole payment completes or none of it does.",
      "It needs online nodes and enough liquidity along the route, so large payments are harder.",
      "It adds to on-chain bitcoin rather than replacing it.",
    ],
    interestingFact: {
      text: "The Lightning Network was described in a paper by Joseph Poon and Thaddeus Dryja that first circulated in 2015. Working implementations reached Bitcoin's main network in 2018.",
      source: LN_PAPER,
    },
    difficultyLevel: "Intermediate",
    sources: [LN_PAPER, BOLTS, { title: "BOLT 4: Onion Routing Protocol", publisher: "Lightning specifications", url: "https://github.com/lightning/bolts/blob/master/04-onion-routing.md" }],
    publishedStatus: "published",
  },
  {
    id: "t22",
    slug: "lightning-invoice",
    title: "What is a Lightning Invoice?",
    shortTitle: "Lightning Invoice",
    category: "payments",
    shortDescription:
      "A one-time payment request that encodes the amount, the recipient and a hash whose secret serves as the receipt.",
    introduction:
      "To be paid over Lightning, the recipient usually creates an invoice: a long string starting with “lnbc”, often shown as a QR code. It tells the payer's wallet how much to send, where to send it, and how the payment will be proven.",
    image: {
      figure: "invoice-anatomy",
      alt: "Annotated breakdown of a Lightning invoice into its prefix, amount, timestamp, tagged fields and signature.",
      size: "wide",
    },
    content: [
      { type: "p", text: "The standard format is defined in the Lightning specification BOLT 11. An invoice is encoded in bech32, the same family of encoding used by modern Bitcoin addresses, and signed by the recipient's {{node|node}} so it can't be tampered with." },
      { type: "h", text: "What is inside" },
      { type: "list", items: [
        "**Prefix.** “lnbc” for Bitcoin mainnet, followed by an optional amount with a multiplier. For example, 2500u means 2,500 micro-bitcoin.",
        "**Payment hash.** The [[sha-256|SHA-256]] hash of a secret (the {{preimage|preimage}}) that only the recipient knows.",
        "**Expiry.** How long the invoice is valid. The default is one hour.",
        "**Description, routing hints and signature.**",
      ] },
      { type: "h", text: "The secret is the receipt" },
      { type: "p", text: "The payer's money travels through [[lightning-channels|channels]] locked to the payment hash. The recipient can only claim it by revealing the preimage, and that revelation passes back along the route to the payer. Holding the preimage is cryptographic proof that the invoice was paid." },
      { type: "p", text: "Because a preimage should only ever be revealed once, classic invoices are single-use. Newer formats, such as BOLT 12 *offers*, add reusable payment requests on top." },
    ],
    tldr: [
      "A Lightning invoice is a one-time payment request, a long string starting “lnbc”, often shown as a QR code.",
      "It holds the amount, the recipient, an expiry and a payment hash, signed by the recipient's node.",
      "The hash comes from a secret only the recipient knows. To claim the money they must reveal it.",
      "That secret travels back to the payer, so holding it proves the invoice was paid.",
      "Because the secret is revealed once, classic invoices are single-use. Newer offers can be reused.",
    ],
    interestingFact: {
      text: "Amounts in an invoice can be specified down to millisatoshis, thousandths of a satoshi, even though the blockchain itself can only record whole satoshis.",
      source: { title: "BOLT 11: Invoice Protocol for Lightning Payments", publisher: "Lightning specifications", url: "https://github.com/lightning/bolts/blob/master/11-payment-encoding.md" },
    },
    difficultyLevel: "Deep",
    sources: [
      { title: "BOLT 11: Invoice Protocol for Lightning Payments", publisher: "Lightning specifications", url: "https://github.com/lightning/bolts/blob/master/11-payment-encoding.md" },
      BOLTS,
      LN_PAPER,
    ],
    publishedStatus: "published",
  },
  {
    id: "t23",
    slug: "lightning-channels",
    title: "What are Lightning Channels?",
    shortTitle: "Lightning Channels",
    category: "payments",
    shortDescription:
      "Two people lock bitcoin in a shared output, then update who owns how much as often as they like, off-chain.",
    introduction:
      "A Lightning channel is a running tab between two parties, backed by real bitcoin. One on-chain transaction locks funds into an output that needs both signatures. After that, the two sides can shift the balance back and forth thousands of times without touching the blockchain.",
    image: {
      figure: "channel-balance",
      alt: "Interactive channel: drag to move the balance between Alice and Bob while the total capacity stays fixed.",
      size: "wide",
    },
    content: [
      { type: "h", text: "The life of a channel" },
      { type: "list", ordered: true, items: [
        "**Open.** A funding transaction locks bitcoin into a 2-of-2 output, a single [[utxos|UTXO]] that needs both parties' signatures to spend.",
        "**Update.** For each payment, both sides sign a new *commitment transaction* reflecting the new balance. Nothing is broadcast.",
        "**Close.** Either side broadcasts the latest commitment, or both cooperate on a clean closing transaction, and the balances are paid out on-chain.",
      ] },
      { type: "h", text: "What stops cheating?" },
      { type: "p", text: "Every time the balance changes, each party hands over a key that *revokes* the previous state. If someone later broadcasts an old, more favourable state, the other side has a window of time to use that revocation key and claim the entire channel balance as a penalty. That makes cheating a losing bet, provided someone is watching the chain, either you or a {{watchtower|watchtower}} service." },
      { type: "h", text: "Capacity and liquidity" },
      { type: "p", text: "A channel's *capacity* is fixed when it is opened. How it is split matters: you can only send what is on your side, and receive what is on the other. Managing that balance, called liquidity, is the main practical skill of running a [[lightning-network|Lightning]] node." },
    ],
    tldr: [
      "A channel is a running tab between two people, backed by bitcoin locked on-chain.",
      "One transaction opens it. After that, every payment is a new balance both sides sign, and nothing is broadcast.",
      "Closing pays out the latest balances on-chain.",
      "Broadcasting an old state lets the other side claim the whole channel as a penalty, so cheating doesn't pay.",
      "You can only send what is on your side and receive what is on theirs. Managing that is called liquidity.",
    ],
    interestingFact: {
      text: "A channel can process many payments yet show up on the blockchain as just two transactions: one to open it and one to close it.",
    },
    difficultyLevel: "Deep",
    sources: [
      { title: "BOLT 2: Peer Protocol for Channel Management", publisher: "Lightning specifications", url: "https://github.com/lightning/bolts/blob/master/02-peer-protocol.md" },
      { title: "BOLT 3: Bitcoin Transaction and Script Formats", publisher: "Lightning specifications", url: "https://github.com/lightning/bolts/blob/master/03-transactions.md" },
      LN_PAPER,
    ],
    publishedStatus: "published",
  },
];
