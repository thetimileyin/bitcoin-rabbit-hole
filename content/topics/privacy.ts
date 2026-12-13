import type { Topic } from "../types";

export const privacy: Topic[] = [
  {
    id: "t18",
    slug: "is-bitcoin-anonymous",
    title: "Is Bitcoin Anonymous?",
    shortTitle: "Anonymity",
    category: "privacy",
    shortDescription:
      "No. Bitcoin is pseudonymous: no names on the ledger, but every transaction is public and traceable.",
    introduction:
      "Bitcoin addresses don't carry names, so it can look anonymous. But every transaction is published forever on a ledger anyone can read. Once one address is linked to you, much of your history can be too. The accurate word is *pseudonymous*.",
    image: {
      figure: "privacy-spectrum",
      alt: "Spectrum from anonymous cash, through pseudonymous Bitcoin, to fully identified bank transfers.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Traditional banking keeps your transactions private from the public but fully visible to the bank and authorities. Bitcoin inverts that. There is no bank collecting your details, but the transaction graph is visible to everyone, including companies that specialise in analysing it." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "Using Bitcoin is like writing in a public diary under a pen name. Nobody knows who the pen name is at first. But every entry stays there forever, and the moment one entry gives you away, everyone can read the rest." },
      { type: "h", text: "How identities get linked" },
      { type: "list", items: [
        "**Exchanges.** Most regulated exchanges require identity verification, which ties your name to the addresses you deposit to and withdraw from.",
        "**Address reuse.** Publishing one address and receiving to it repeatedly groups those payments together.",
        "**Spending patterns.** Combining several [[utxos|UTXOs]] in one transaction suggests they share an owner.",
        "**Network leaks.** Wallets that query third-party servers reveal which addresses they care about.",
      ] },
      { type: "h", text: "A trail, step by step" },
      { type: "list", ordered: true, items: [
        "Ama buys bitcoin on an exchange that has a copy of her passport.",
        "She withdraws it to her own wallet. The exchange records the address it sent to.",
        "She pays Kofi from that wallet. The payment and her {{change-output|change}} are public on the blockchain.",
        "Anyone who knows the exchange's records, or just one of Ama's addresses, can now follow the money forward, and Kofi can see what is left in the coin she paid him from.",
      ] },
      { type: "quote", text: "a new key pair should be used for each transaction", cite: "Bitcoin whitepaper, section 10: Privacy", href: "https://bitcoin.org/bitcoin.pdf" },
      { type: "p", text: "Satoshi's own advice, in the {{whitepaper|whitepaper}}, was to use a fresh address for every payment. The whitepaper also admits that transactions with several inputs reveal common ownership. Privacy in Bitcoin is something you practise, not something you get by default. See [[transaction-privacy|how transaction privacy works]] and [[coinjoin|CoinJoin]]." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“Bitcoin is anonymous.”** It is pseudonymous. Addresses carry no names, but every payment is public and permanent.",
        "**“Bitcoin is perfect for hiding money.”** The public ledger has helped investigators trace stolen and criminal funds many times.",
        "**“A new address each time makes me private.”** It helps a lot, but spending patterns, change and exchange records can still link your addresses.",
        "**“Only people with something to hide want privacy.”** A public balance can show strangers how much you own and where you spend it, which is a safety risk as well as a privacy one.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Assume exchange purchases are tied to your name.** Plan as if anything withdrawn from a verified account is linked to you.",
        "**Use a fresh address for every payment.** Most modern wallets do this for you. Avoid posting one address for repeated payments.",
        "**Be careful what you share.** A screenshot of a transaction or an address in a public post can link your whole history.",
        "**Your own node helps.** Connecting your wallet to your own [[bitcoin-nodes|node]] stops it telling a stranger's server which addresses are yours.",
      ] },
    ],
    tldr: [
      "Bitcoin is pseudonymous, not anonymous. Addresses carry no names, but every payment is public and permanent.",
      "Once one address is linked to you, through an exchange, a post or a payment, much of your history can be traced.",
      "Satoshi's advice was a fresh address for every payment, and most wallets now do that automatically.",
      "Privacy in Bitcoin is something you practise, and mistakes made today stay on the ledger for good.",
    ],
    interestingFact: {
      text: "Because the ledger is permanent, privacy mistakes are permanent too. A link made today can be analysed with better techniques years from now.",
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Bitcoin: A Peer-to-Peer Electronic Cash System, section 10", publisher: "Satoshi Nakamoto, 2008", url: "https://bitcoin.org/bitcoin.pdf" },
      { title: "Privacy", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Privacy" },
      { title: "Protect your privacy", publisher: "bitcoin.org", url: "https://bitcoin.org/en/protect-your-privacy" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t19",
    slug: "coinjoin",
    title: "What is CoinJoin?",
    shortTitle: "CoinJoin",
    category: "privacy",
    shortDescription:
      "A transaction built jointly by many people so that observers can't tell whose coins went where.",
    introduction:
      "CoinJoin is a cooperative transaction. Several people each contribute coins as inputs and receive outputs of identical size. From the outside, every output looks the same, so the link between who paid in and who got paid out is broken.",
    image: {
      figure: "coinjoin-mix",
      alt: "Diagram of five inputs of different sizes from five people becoming five equal outputs, with unclear links between them.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Normally, observers assume every input in a transaction belongs to the same person, the *common-input-ownership heuristic*. CoinJoin deliberately breaks that assumption. It is an ordinary Bitcoin [[bitcoin-transaction|transaction]], and the network treats it like any other. Each participant signs only their own input, and only after checking that their output is included, so nobody can steal from anyone else." },
      { type: "h", text: "What makes one effective" },
      { type: "list", items: [
        "**Equal outputs.** If five people each receive 0.1 BTC, any of them could own any of the five outputs.",
        "**More participants.** A larger group makes it harder to guess which output belongs to whom.",
        "**Careful follow-up.** Merging the mixed output with your old coins later can undo the benefit.",
      ] },
      { type: "p", text: "Change outputs, which are the leftover amounts that don't fit the equal size, can still be traced, so implementations differ mainly in how they handle change and how they find participants. Some use a coordinator. Others use a marketplace where some people pay others to join." },
      { type: "p", text: "CoinJoin is one tool among several. Its value depends on the habits around it, covered in [[transaction-privacy|how transaction privacy works]]." },
    ],
    tldr: [
      "CoinJoin is one transaction built by many people, each paying in and receiving an output of the same size.",
      "Equal outputs mean observers can't tell which output belongs to whom.",
      "It breaks the usual assumption that all inputs in a transaction share an owner.",
      "Each person signs only their own input after checking their output is there, so nobody can steal.",
      "Leftover change can still be traced, and merging mixed coins with old ones later undoes the benefit.",
    ],
    interestingFact: {
      text: "The idea was set out by Bitcoin developer Gregory Maxwell in a 2013 forum post titled “CoinJoin: Bitcoin privacy for the real world”, which pointed out that it needed no change to Bitcoin itself.",
      source: { title: "CoinJoin: Bitcoin privacy for the real world", publisher: "Bitcointalk, 2013", url: "https://bitcointalk.org/index.php?topic=279249.0" },
    },
    difficultyLevel: "Deep",
    sources: [
      { title: "CoinJoin: Bitcoin privacy for the real world", publisher: "Bitcointalk, 2013", url: "https://bitcointalk.org/index.php?topic=279249.0" },
      { title: "CoinJoin", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/CoinJoin" },
      { title: "Privacy", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Privacy" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t20",
    slug: "transaction-privacy",
    title: "How does Bitcoin Transaction Privacy work?",
    shortTitle: "Transaction Privacy",
    category: "privacy",
    shortDescription:
      "The habits and tools that stop a public ledger from becoming a public diary.",
    introduction:
      "On a public ledger, privacy comes down to how much an observer can infer. Analysts use rules of thumb, called heuristics, to group addresses and follow money. Good privacy practice is about not giving those heuristics anything to work with.",
    image: {
      figure: "common-input",
      alt: "Diagram showing how an observer links three addresses because they were spent together in one transaction, and guesses which output is change.",
      size: "inset",
    },
    content: [
      { type: "h", text: "What observers look for" },
      { type: "list", items: [
        "**Common inputs.** Coins spent together probably share an owner.",
        "**Change detection.** A round-number output is probably the payment, and the odd amount probably the change.",
        "**Address reuse.** Repeated use of one address joins every payment to it.",
        "**Timing and network data.** Who broadcast a transaction first, and when.",
      ] },
      { type: "h", text: "What helps" },
      { type: "list", items: [
        "**Fresh addresses.** Modern wallets generate a new address for every receipt automatically.",
        "**Coin control.** Choosing which [[utxos|UTXOs]] to spend, and not merging coins with different histories.",
        "**Your own node.** A wallet backed by your own [[bitcoin-nodes|node]] doesn't reveal your addresses to anyone else.",
        "**Collaborative transactions.** [[coinjoin|CoinJoin]] breaks the common-input assumption, and {{payjoin|PayJoin}} (BIP 78) mixes the sender's and receiver's inputs in a normal-looking payment.",
        "**Off-chain payments.** Individual [[lightning-network|Lightning]] payments aren't published on the blockchain at all.",
      ] },
      { type: "p", text: "Protocol upgrades help too. Since {{taproot|Taproot}} (2021), many complex spending conditions look identical to simple payments, which gives analysts less to tell transactions apart." },
      { type: "p", text: "None of this is absolute. Privacy is a spectrum, and each technique adds uncertainty for an observer rather than guaranteeing anonymity." },
    ],
    tldr: [
      "On a public ledger, privacy depends on how much an observer can infer.",
      "Analysts group coins spent together, spot change, follow reused addresses and watch network timing.",
      "Fresh addresses, coin control and your own node give them less to work with.",
      "CoinJoin, PayJoin and Lightning payments add more uncertainty.",
      "Privacy is a spectrum: each technique makes an observer less sure, none guarantees anonymity.",
    ],
    interestingFact: {
      text: "Heuristics are guesses, not proofs. Collaborative transactions such as PayJoin work partly by making those guesses wrong, which makes them less reliable for everyone.",
      source: { title: "BIP 78: A Simple Payjoin Proposal", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0078.mediawiki" },
    },
    difficultyLevel: "Deep",
    sources: [
      { title: "Privacy", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Privacy" },
      { title: "BIP 78: A Simple Payjoin Proposal", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0078.mediawiki" },
      { title: "BIP 341: Taproot", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki" },
      { title: "Protect your privacy", publisher: "bitcoin.org", url: "https://bitcoin.org/en/protect-your-privacy" },
    ],
    publishedStatus: "published",
  },
];
