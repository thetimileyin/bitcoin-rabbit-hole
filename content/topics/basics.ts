import type { Topic } from "../types";

const WHITEPAPER = {
  title: "Bitcoin: A Peer-to-Peer Electronic Cash System",
  publisher: "Satoshi Nakamoto, 2008",
  url: "https://bitcoin.org/bitcoin.pdf",
};

export const basics: Topic[] = [
  {
    id: "t01",
    slug: "what-is-bitcoin",
    title: "What is Bitcoin?",
    shortTitle: "Bitcoin",
    category: "basics",
    shortDescription:
      "A digital currency that works without a bank, run by a network of computers that agree on one shared ledger.",
    introduction:
      "Bitcoin is money that nobody issues and nobody controls. It is a shared record of who owns what, copied across thousands of computers that check each other's work, so you can send value to anyone without asking a bank for permission.",
    image: {
      figure: "bitcoin-overview",
      alt: "Diagram of three ideas that make Bitcoin: a shared ledger, proof of work, and a peer-to-peer network of nodes.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Before Bitcoin, sending money online meant trusting an intermediary. A bank or payment company keeps the ledger, checks that you have the funds, and stops you spending the same money twice. Bitcoin's insight was a way to solve that {{double-spend|double-spending}} problem with no intermediary at all." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "Picture a notebook that lists every payment ever made. Instead of one bank holding it, thousands of people around the world keep identical copies, and they all check every new entry against the rules before writing it in." },
      { type: "p", text: "You can only write an entry that spends money the notebook says is yours, and you prove it is yours with a signature nobody else can forge. Roughly every ten minutes a new page of entries is added, and everyone checks that page too. Your balance is simply what the notebook says you own. There is no account behind it and no company that can change it." },
      { type: "h", text: "Three ideas working together" },
      { type: "list", items: [
        "**A public ledger.** Every transaction is recorded in the [[blockchain|blockchain]], a history that anyone can download and check.",
        "**A way to agree without a leader.** [[proof-of-work|Proof of work]] makes adding a page to that history expensive, so rewriting it is impractical.",
        "**A network that enforces the rules.** Thousands of independent [[bitcoin-nodes|nodes]] reject anything that breaks the rules, whoever sends it.",
      ] },
      { type: "p", text: "None of these ideas was entirely new. Digital signatures, hash chains and proof of work all existed before 2008. What was new was combining them so that strangers could agree on one ledger without trusting each other." },
      { type: "quote", text: "A purely peer-to-peer version of electronic cash would allow online payments to be sent directly from one party to another without going through a financial institution.", cite: "Bitcoin whitepaper, abstract", href: "https://bitcoin.org/bitcoin.pdf" },
      { type: "h", text: "A payment, step by step" },
      { type: "p", text: "Say Ama wants to send Kofi 0.001 bitcoin, which is 100,000 [[satoshi-unit|satoshis]]. Here is what happens." },
      { type: "list", ordered: true, items: [
        "Kofi's wallet shows him an {{address|address}}, usually as a QR code. He sends it to Ama.",
        "Ama's wallet builds a [[bitcoin-transaction|transaction]] that spends some of her bitcoin to that address, and signs it with her {{private-key|private key}}. The signature proves the coins are hers without revealing the key.",
        "Her wallet sends the transaction to the network. Nodes check the signature and that the coins have not already been spent, then pass it on. It waits in the {{mempool|mempool}} with other unconfirmed payments.",
        "A [[bitcoin-mining|miner]] includes it in the next block, usually choosing the transactions that pay the highest fees. A block is found about every ten minutes on average.",
        "Kofi's wallet now shows the payment with one {{confirmation|confirmation}}. Each block added after it makes it harder to undo, which is why people receiving large amounts often wait for several.",
      ] },
      { type: "p", text: "Notice who was not involved: no bank, no payment company and no one's permission. The rules were checked by thousands of computers that neither Ama nor Kofi has ever met." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“You have to buy a whole bitcoin.”** No. One bitcoin divides into 100 million satoshis, and you can own or send any number of them.",
        "**“Your wallet app holds your coins.”** Not quite. The coins exist only as entries in the ledger. A wallet holds the keys that let you spend them, which is why the keys matter so much.",
        "**“Bitcoin is anonymous.”** Every transaction is public and permanent. Addresses don't carry names, but they can often be linked to people. See [[is-bitcoin-anonymous|Is Bitcoin anonymous?]]",
        "**“Someone could just make more.”** Every node checks the issuance schedule, so a block that pays its miner too much is rejected. The [[supply-cap|supply cap]] of 21 million is enforced by the whole network, not promised by a company.",
        "**“Bitcoin gets hacked.”** The hacks in the news are almost always of exchanges and other companies holding people's bitcoin, not of the network itself.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**You can hold it yourself.** With {{self-custody|self-custody}}, nobody can freeze or seize your bitcoin. Nobody can recover it for you either, so the {{seed-phrase|seed phrase}} that backs up your keys is everything.",
        "**Or someone can hold it for you.** An exchange or {{custodial-wallet|custodial wallet}} is easier to start with, but then you are trusting that company, much like a bank.",
        "**Payments are final.** There are no chargebacks. Check the address before you send, because a mistake can't be reversed by anyone.",
        "**Everything is public.** Anyone can see the amounts and addresses involved in every payment, so it pays to learn the basics of [[transaction-privacy|privacy]].",
        "**The price moves a lot.** Bitcoin's value in pounds or dollars can rise or fall sharply in a short time.",
      ] },
      { type: "h", text: "Bitcoin and bitcoin" },
      { type: "p", text: "By convention, *Bitcoin* with a capital B is the network and the protocol, and *bitcoin* in lower case is the unit of currency, sometimes written BTC." },
      { type: "p", text: "The system was described in a nine-page paper published in October 2008 by the pseudonymous [[satoshi-nakamoto|Satoshi Nakamoto]]. The network started on 3 January 2009 with the [[genesis-block|genesis block]], and it has been producing blocks ever since." },
    ],
    tldr: [
      "Bitcoin is money that no company or government runs. A shared ledger of who owns what is copied across thousands of computers that check each other's work.",
      "You prove bitcoin is yours with a {{private-key|private key}}. Whoever holds the keys controls the coins, so the {{seed-phrase|seed phrase}} that backs them up is everything.",
      "Payments go straight from one person to another. Miners add them to the ledger about every ten minutes, and once confirmed they can't be reversed.",
      "There will only ever be 21 million bitcoin, and each one divides into 100 million [[satoshi-unit|satoshis]], so you never need to buy a whole one.",
      "It isn't anonymous: every payment is public and permanent. And the price can rise or fall sharply in a short time.",
    ],
    interestingFact: {
      text: "The {{whitepaper|whitepaper}} never uses the word “blockchain”. It describes a “chain of blocks”, and the single word only became common years later.",
      source: WHITEPAPER,
    },
    difficultyLevel: "Starter",
    sources: [
      WHITEPAPER,
      { title: "Bitcoin Developer Guide: Block Chain", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/devguide/block_chain.html" },
      { title: "Bitcoin whitepaper announcement, cryptography mailing list", publisher: "Satoshi Nakamoto Institute", url: "https://satoshi.nakamotoinstitute.org/emails/cryptography/1/" },
      { title: "How does Bitcoin work?", publisher: "bitcoin.org", url: "https://bitcoin.org/en/how-it-works" },
      { title: "Bitcoin Developer Guide: Transactions", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/devguide/transactions.html" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t02",
    slug: "satoshi-nakamoto",
    title: "Who is Satoshi Nakamoto?",
    shortTitle: "Satoshi Nakamoto",
    category: "basics",
    shortDescription:
      "The pseudonymous creator of Bitcoin, who wrote the whitepaper and the first software, then disappeared.",
    introduction:
      "Satoshi Nakamoto is the name signed on the Bitcoin {{whitepaper|whitepaper}}. Nobody has publicly proven who used that name. Satoshi wrote the first software, guided the project for about two years, then stopped communicating in 2011.",
    image: {
      figure: "whitepaper-page",
      alt: "The title page of the Bitcoin whitepaper, signed Satoshi Nakamoto, beside what is known of the author: a name, no photo and no proof of identity.",
    },
    content: [
      { type: "p", text: "Everything we know about Satoshi comes from their writing: the whitepaper, the code, hundreds of forum posts and a set of emails with early contributors. Those texts show someone fluent in cryptography and economics, careful about security, and deliberately private about their identity." },
      { type: "h", text: "The public record" },
      { type: "timeline", events: [
        { date: "31 Oct 2008", text: "The whitepaper is posted to a cryptography mailing list." },
        { date: "3 Jan 2009", text: "Satoshi mines the [[genesis-block|genesis block]]." },
        { date: "Jan 2009", text: "Bitcoin v0.1 is released as open-source software." },
        { date: "12 Jan 2009", text: "The first transaction between two people: Satoshi sends 10 bitcoin to the developer Hal Finney." },
        { date: "12 Dec 2010", text: "Satoshi's last known public forum post." },
        { date: "Early 2011", text: "The last known private emails, saying they had moved on to other things." },
      ] },
      { type: "p", text: "By the time Satoshi left, other developers, notably Gavin Andresen, were already maintaining the software. Bitcoin kept running. Arguably that is the point: a system designed to need no central authority turned out not to need its founder either." },
      { type: "h", text: "Why the identity is unknown" },
      { type: "p", text: "Many people have been suggested as Satoshi, and a few have claimed to be. None of the claims has been backed by the one thing that would settle it: a signature made with keys known to belong to Satoshi. Treat any confident answer to “who is Satoshi?” with caution." },
      { type: "p", text: "Researchers have tried to identify which early blocks Satoshi mined, and some estimate a large holding of coins that have never moved. These estimates are inferences from on-chain patterns and are still debated." },
    ],
    interestingFact: {
      text: "The smallest unit of bitcoin, one hundred-millionth of a coin, is called a satoshi in their honour.",
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "The complete writings of Satoshi Nakamoto", publisher: "Satoshi Nakamoto Institute", url: "https://satoshi.nakamotoinstitute.org/" },
      WHITEPAPER,
      { title: "Satoshi Nakamoto", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Satoshi_Nakamoto" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t03",
    slug: "satoshi-unit",
    title: "What is a Satoshi?",
    shortTitle: "Satoshi (unit)",
    category: "basics",
    shortDescription:
      "The smallest unit of bitcoin recorded on the blockchain: one hundred-millionth of a coin.",
    introduction:
      "A satoshi, or sat, is 0.00000001 bitcoin. It is the smallest amount the Bitcoin blockchain can record, and under the hood it is the only unit the software actually uses.",
    image: {
      figure: "sats-scale",
      alt: "Scale showing one bitcoin divided by powers of ten down to one satoshi.",
      size: "wide",
    },
    content: [
      { type: "p", text: "Wallets usually show balances in bitcoin, but the protocol stores every amount as a whole number of satoshis. A transaction output of 0.5 BTC is really an output of 50,000,000 sats. Using whole numbers avoids the rounding errors that come with decimals." },
      { type: "definition", term: "1 bitcoin", text: "= 100,000,000 satoshis" },
      { type: "p", text: "As the price of one bitcoin rose, prices in whole bitcoin became awkward. Paying 0.00004 BTC for something is hard to read. Paying 4,000 sats is not. That is why many wallets and shops now quote prices in sats, especially for small payments on the [[lightning-network|Lightning Network]]." },
      { type: "h", text: "Smaller than the smallest unit" },
      { type: "p", text: "Lightning channels track balances in *millisatoshis*, thousandths of a satoshi. Those fractions only exist inside channels. When a channel is settled on the blockchain, amounts are rounded to whole sats, because that is the smallest unit the blockchain can record." },
      { type: "p", text: "Because amounts are counted in sats, Bitcoin's famous [[supply-cap|21 million cap]] is really a cap of about 2.1 quadrillion satoshis. Rounding in the issuance schedule means the true total is slightly less than 21 million." },
    ],
    interestingFact: {
      text: "Nobody official named it. The term was coined by users of the Bitcointalk forum as a tribute to Bitcoin's creator, and it stuck.",
      source: { title: "Satoshi (unit)", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Satoshi_(unit)" },
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Satoshi (unit)", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Satoshi_(unit)" },
      { title: "Bitcoin Developer Reference: Transactions", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/reference/transactions.html" },
      { title: "BOLT 11: Invoice Protocol for Lightning Payments", publisher: "Lightning specifications", url: "https://github.com/lightning/bolts/blob/master/11-payment-encoding.md" },
    ],
    publishedStatus: "published",
  },
  {
    id: "t04",
    slug: "bitcoin-nodes",
    title: "What are Bitcoin Nodes?",
    shortTitle: "Nodes",
    category: "basics",
    shortDescription:
      "Computers running Bitcoin software that check every block and transaction against the rules.",
    introduction:
      "A node is a computer running Bitcoin software. A full node downloads every block, checks every rule for itself and refuses anything invalid. It doesn't take anyone's word for it, including miners'.",
    image: {
      figure: "node-network",
      alt: "Network diagram of independent nodes connected to several peers, passing a transaction along.",
      size: "inset",
    },
    content: [
      { type: "p", text: "There is no Bitcoin server. There are thousands of independent nodes, each connected to a handful of peers. When you broadcast a [[bitcoin-transaction|transaction]], it hops from node to node. Each one checks it before passing it on." },
      { type: "h", text: "What a full node checks" },
      { type: "list", items: [
        "Every signature is valid and every coin being spent actually exists and hasn't been spent.",
        "No block creates more new bitcoin than the issuance schedule allows.",
        "Every block carries enough [[proof-of-work|proof of work]] and links to the block before it.",
        "Blocks and transactions follow the size and format rules.",
      ] },
      { type: "p", text: "This is why miners cannot simply change the rules. A miner who produces a block awarding itself extra bitcoin has wasted its work: nodes reject the block, and the rest of the network carries on without it." },
      { type: "h", text: "Running your own" },
      { type: "p", text: "{{bitcoin-core|Bitcoin Core}}, the most widely used node software, runs on an ordinary computer. A {{pruned-node|pruned}} node verifies the entire history, then deletes old blocks to save space. Because it still checked everything itself, it offers the same security." },
      { type: "p", text: "A wallet connected to your own node also helps [[transaction-privacy|privacy]]. Without one, your wallet asks somebody else's server about your addresses, which tells that server which addresses are yours." },
    ],
    interestingFact: {
      text: "Mining and validation are separate jobs. Most nodes never mine a single block, yet they decide which blocks count.",
    },
    difficultyLevel: "Starter",
    sources: [
      { title: "Bitcoin Developer Guide: P2P Network", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/devguide/p2p_network.html" },
      { title: "Running a full node", publisher: "bitcoin.org", url: "https://bitcoin.org/en/full-node" },
      { title: "About Bitcoin Core", publisher: "bitcoincore.org", url: "https://bitcoincore.org/en/about/" },
    ],
    publishedStatus: "published",
  },
];
