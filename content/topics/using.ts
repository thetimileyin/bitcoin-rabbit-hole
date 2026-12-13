import type { Topic } from "../types";

/*
  Using Bitcoin: the practical topics a newcomer looks for first.
  Explains how things work. Never names exchanges or wallet makers, and never says what to buy or when.
*/

const ORG_WALLETS = { title: "Choose your wallet", publisher: "bitcoin.org", url: "https://bitcoin.org/en/choose-your-wallet" };
const ORG_SECURE = { title: "Securing your wallet", publisher: "bitcoin.org", url: "https://bitcoin.org/en/secure-your-wallet" };
const ORG_KNOW = { title: "Some things you need to know", publisher: "bitcoin.org", url: "https://bitcoin.org/en/you-need-to-know" };
const ORG_BUY = { title: "Buy bitcoin", publisher: "bitcoin.org", url: "https://bitcoin.org/en/buy" };
const WIKI_WALLET = { title: "Wallet", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Wallet" };
const WIKI_SEED = { title: "Seed phrase", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Seed_phrase" };
const WIKI_SECURING = { title: "Securing your wallet", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Securing_your_wallet" };
const WIKI_ADDRESS = { title: "Address", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Address" };
const WIKI_REUSE = { title: "Address reuse", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Address_reuse" };
const WIKI_HW = { title: "Hardware wallet", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Hardware_wallet" };
const WIKI_CONF = { title: "Confirmation", publisher: "Bitcoin Wiki", url: "https://en.bitcoin.it/wiki/Confirmation" };
const BIP39 = { title: "BIP 39: Mnemonic code for generating deterministic keys", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki" };
const BIP32 = { title: "BIP 32: Hierarchical deterministic wallets", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki" };
const BIP173 = { title: "BIP 173: Base32 address format for native v0-16 witness outputs", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0173.mediawiki" };
const BIP350 = { title: "BIP 350: Bech32m format for v1+ witness addresses", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0350.mediawiki" };
const BIP174 = { title: "BIP 174: Partially Signed Bitcoin Transaction Format", publisher: "Bitcoin Improvement Proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0174.mediawiki" };
const DEV_WALLETS = { title: "Bitcoin Developer Guide: Wallets", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/devguide/wallets.html" };
const DEV_TX = { title: "Bitcoin Developer Guide: Transactions", publisher: "developer.bitcoin.org", url: "https://developer.bitcoin.org/devguide/transactions.html" };
const FCA_SCAMSMART = { title: "ScamSmart", publisher: "Financial Conduct Authority (UK)", url: "https://www.fca.org.uk/scamsmart" };
const FCA_AVOID = { title: "How to avoid investment scams", publisher: "Financial Conduct Authority (UK)", url: "https://www.fca.org.uk/scamsmart/how-avoid-investment-scams" };
const FCA_CRYPTO = { title: "Cryptoassets", publisher: "Financial Conduct Authority (UK)", url: "https://www.fca.org.uk/consumers/cryptoassets" };
const NCSC_PHISHING = { title: "Phishing: spot and report scam emails, texts, websites and calls", publisher: "National Cyber Security Centre (UK)", url: "https://www.ncsc.gov.uk/collection/phishing-scams" };
const HMRC_TAX = { title: "Tax on cryptoassets", publisher: "GOV.UK", url: "https://www.gov.uk/government/publications/tax-on-cryptoassets" };

export const using: Topic[] = [
  /* ------------------------------------------------------------------ */
  {
    id: "t26",
    slug: "bitcoin-wallet",
    title: "What is a Bitcoin wallet?",
    shortTitle: "Wallet",
    category: "using",
    shortDescription: "Software or a device that holds your keys. The bitcoin itself never leaves the ledger.",
    introduction:
      "A Bitcoin wallet doesn't hold coins the way a leather wallet holds notes. It holds the keys that let you spend coins recorded on the shared ledger. Lose the keys and the coins are stuck; share them and someone else can spend them.",
    image: {
      figure: "keys-not-coins",
      alt: "Diagram: the coins sit on the public ledger, and the wallet holds only the keys that unlock them.",
    },
    content: [
      { type: "p", text: "The word *wallet* is a little misleading. Every bitcoin that exists is an entry on the [[blockchain|blockchain]], copied on thousands of computers. What your wallet stores is a set of {{private-key|private keys}}: secret numbers that prove you are allowed to spend particular entries." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "Think of the ledger as a wall of glass lockers in a public square. Anyone can see what is inside every locker, but only the holder of the right key can open one. Your wallet is a key ring. When you “send bitcoin”, your wallet uses a key to sign a note saying this locker's contents now belong to someone else." },
      { type: "p", text: "That is why people say *not your keys, not your coins*. Whoever controls the keys controls the bitcoin, whatever any app or company says." },
      { type: "h", text: "What a wallet actually does" },
      { type: "list", items: [
        "**Keeps your keys.** Modern wallets make all of them from a single backup, the [[seed-phrase|seed phrase]].",
        "**Shows you addresses.** Each time you want to be paid, it gives you a fresh [[bitcoin-address|address]] to share.",
        "**Works out your balance.** It looks up the coins on the ledger that your keys can unlock and adds them up.",
        "**Builds and signs payments.** It picks coins to spend, sets the fee and signs with your keys. See [[send-bitcoin|how sending works]].",
      ] },
      { type: "h", text: "Kinds of wallet" },
      { type: "compare", columns: [
        { title: "Custodial", points: [
          "A company holds the keys for you, like an exchange account.",
          "Easy to start, and a password reset is possible.",
          "You are trusting that company to stay honest, solvent and online.",
        ] },
        { title: "Self-custody", points: [
          "You hold the keys, on a phone, computer or dedicated device.",
          "Nobody can freeze or take your bitcoin.",
          "Nobody can recover it for you either. The backup is your job.",
        ] },
      ] },
      { type: "p", text: "Self-custody wallets come in several forms. A {{hot-wallet|hot wallet}} is an app on an internet-connected phone or computer: convenient for everyday amounts. A [[hardware-wallet|hardware wallet]] keeps the keys on a small dedicated device that never exposes them to your computer. The trade-offs are covered in [[self-custody|What is self-custody?]]" },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“If I delete the app, my bitcoin is gone.”** The bitcoin stays on the ledger. With your seed phrase you can restore the same keys in another wallet and carry on.",
        "**“My wallet is stored in the cloud by Bitcoin.”** There is no Bitcoin company. A self-custody wallet's keys exist only where you put them.",
        "**“Different wallets can't see each other's coins.”** Most wallets follow the same standards, so one seed phrase usually works across many apps.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Know which kind you have.** If you can reset a password by email, a company holds your keys.",
        "**Back up the seed phrase on paper or metal,** and keep it offline. It is the wallet.",
        "**Start small.** Try receiving and sending a small amount before trusting a wallet with more.",
      ] },
    ],
    tldr: [
      "A wallet holds keys, not coins. The bitcoin stays on the public ledger.",
      "The keys prove you can spend particular coins. Whoever holds them controls the bitcoin.",
      "With a custodial wallet a company holds the keys; with self-custody you do.",
      "Modern wallets make every key from one backup, the [[seed-phrase|seed phrase]], so you can restore them in another app.",
    ],
    interestingFact: {
      text: "The idea of making every key in a wallet from one starting number, so that one backup covers them all, was standardised in 2012 as BIP 32. Before that, wallets made random keys and people had to back up again after every new address.",
      source: BIP32,
    },
    difficultyLevel: "Starter",
    sources: [ORG_WALLETS, WIKI_WALLET, DEV_WALLETS, BIP32],
    publishedStatus: "published",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "t27",
    slug: "seed-phrase",
    title: "What is a seed phrase?",
    shortTitle: "Seed phrase",
    category: "using",
    shortDescription: "Twelve or twenty-four words that are the whole wallet. Anyone who has them has the bitcoin.",
    introduction:
      "A seed phrase is a list of 12 or 24 ordinary words that a wallet shows you once, when you create it. Every key in the wallet is worked out from those words, so they are a complete backup. They are also the one thing a thief needs.",
    image: {
      figure: "seed-to-keys",
      alt: "Diagram: twelve words become one seed, which produces every key and address the wallet will ever use.",
    },
    content: [
      { type: "p", text: "Wallets need to back up a very large random number. Written as digits it would be easy to miscopy, so the BIP 39 standard turns it into words from a fixed list of 2,048. Twelve words carry 128 bits of randomness; twenty-four carry 256. The last word also contains a small checksum, so most typos are caught when you restore." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "Your seed phrase is the master key to your [[bitcoin-wallet|wallet]]. Type it into any compatible wallet app and the same keys, addresses and balance appear. The app on your phone is just a convenient copy. The words are the original." },
      { type: "p", text: "That cuts both ways. If your phone is lost, the words bring everything back. If someone else sees the words, they can do the same, from anywhere in the world, and nobody can reverse it." },
      { type: "h", text: "How twelve words become a whole wallet" },
      { type: "list", ordered: true, items: [
        "The wallet picks a random number and shows it to you as words from the standard list.",
        "The words are turned into a *seed*, a longer number used as the root of every key.",
        "From that seed, the wallet derives as many {{private-key|private keys}} as it needs, in a fixed order, each with its own [[bitcoin-address|address]].",
        "Because the order is fixed, restoring the words recreates exactly the same keys.",
      ] },
      { type: "h", text: "Keeping it safe" },
      { type: "list", items: [
        "**Write it on paper or stamp it in metal.** Not in a photo, a notes app, an email or a cloud drive.",
        "**Keep it somewhere only you, or people you trust, can reach.** Some people keep a second copy in a separate place in case of fire or flood.",
        "**Never type it into a website** or share it with anyone, including anyone claiming to be support. No legitimate company will ask. See [[bitcoin-scams|how scams work]].",
        "**Check you wrote it correctly** before sending any bitcoin to the wallet. Many wallets ask you to confirm a few words for this reason.",
      ] },
      { type: "p", text: "Some wallets offer an optional {{passphrase|passphrase}}, sometimes called a 25th word. It changes every key, so the words alone are no longer enough. It adds protection, but if you forget the passphrase the bitcoin is lost too." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“The seed phrase is a password for the app.”** It is far more: it is the wallet itself. An app password only locks one copy on one device.",
        "**“Someone could guess my words.”** Twelve words from a list of 2,048 give more combinations than there are grains of sand on Earth, many times over. Guessing is not a realistic threat; being tricked into revealing them is.",
        "**“I can reset it if I lose it.”** There is no reset. Without the words, and with the device gone, nobody can recover the bitcoin.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Treat the words like the cash itself,** because they are.",
        "**Write them down the moment the wallet shows them,** and keep them offline.",
        "**Any request for your seed phrase is a scam.** Close the conversation.",
      ] },
    ],
    tldr: [
      "A seed phrase is 12 or 24 words that a wallet shows you once.",
      "Every key in the wallet comes from those words, so they restore everything in any compatible app.",
      "Anyone who sees the words can take the bitcoin, and nobody can reverse it.",
      "Write them on paper or metal and keep them offline. Never type them into a website or give them to anyone.",
    ],
    interestingFact: {
      text: "The BIP 39 word list is chosen so that the first four letters of every word are unique. That means a wallet can recognise each word from its first four letters, which makes stamping a backup into a small metal plate practical.",
      source: BIP39,
    },
    difficultyLevel: "Starter",
    sources: [BIP39, WIKI_SEED, ORG_SECURE, WIKI_SECURING],
    publishedStatus: "published",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "t28",
    slug: "self-custody",
    title: "What is self-custody?",
    shortTitle: "Self-custody",
    category: "using",
    shortDescription: "Holding your own keys instead of trusting a company to hold them for you.",
    introduction:
      "Self-custody means you hold the keys to your bitcoin yourself, rather than leaving them with an exchange or app. It removes the company from the picture: nobody can freeze your coins, and nobody can lose them for you. It also makes you the only one who can keep them safe.",
    image: {
      figure: "custody-compare",
      alt: "Comparison: who holds the keys, who can freeze the bitcoin, and who can recover it, with a company or by yourself.",
    },
    content: [
      { type: "p", text: "When you buy bitcoin on an exchange, it usually starts out in a {{custodial-wallet|custodial}} account. The exchange holds the [[seed-phrase|keys]] and shows you a balance, much as a bank shows you a balance. Withdrawing it to a [[bitcoin-wallet|wallet]] whose keys only you hold is self-custody." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "Leaving bitcoin with a company is like keeping cash in someone else's safe. It is convenient, and they may be very good at safes. But you have to trust them, and if they go bust, get hacked or freeze your account, you are queuing with everyone else. Self-custody is keeping the cash in your own safe. Nobody can stop you opening it. Nobody else can open it for you if you lose the combination." },
      { type: "h", text: "The trade-off" },
      { type: "compare", columns: [
        { title: "A company holds the keys", points: [
          "Simple to start, with password resets and customer support.",
          "The company can freeze withdrawals or close accounts.",
          "If it fails or is hacked, you may get back only part of what you held, or nothing.",
          "Usually needed for buying and selling anyway.",
        ] },
        { title: "You hold the keys", points: [
          "Nobody can freeze, block or seize your bitcoin.",
          "There is no company that can fail with your coins.",
          "You must back up the seed phrase and keep it secret.",
          "Mistakes are permanent. There is no support line.",
        ] },
      ] },
      { type: "p", text: "Many people use both: an exchange account to buy, and a self-custody wallet to hold anything they intend to keep. The step between them is a withdrawal, an ordinary [[send-bitcoin|bitcoin payment]] from the exchange to your own [[bitcoin-address|address]]." },
      { type: "h", text: "Levels of self-custody" },
      { type: "list", items: [
        "**A phone wallet.** Free and quick. The keys live on a device that is also online, so it suits everyday amounts.",
        "**A hardware wallet.** A small device that keeps the keys offline and signs payments itself. See [[hardware-wallet|hardware wallets]].",
        "**Multisig.** Spending needs, say, two keys out of three, kept in different places, so one lost or stolen key is not enough to lose the bitcoin. See {{multisig|multisig}}.",
      ] },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“My exchange balance is my bitcoin.”** It is a promise from the exchange. History has several examples of exchanges that could not keep that promise.",
        "**“Self-custody is only for experts.”** Creating a wallet takes minutes. The real skill is looking after the backup.",
        "**“If I hold my own keys, the government can't see my bitcoin.”** Every transaction is still public on the ledger. Custody and [[is-bitcoin-anonymous|privacy]] are separate questions.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Decide how much you are comfortable leaving with a company,** and move the rest to keys you hold.",
        "**Practise with a small withdrawal first,** then send the rest once you know it works.",
        "**Plan for the backup before you need it.** See [[lost-keys|what happens if you lose your keys]].",
      ] },
    ],
    tldr: [
      "Self-custody means you hold your own keys instead of an exchange or app holding them.",
      "Nobody can freeze or seize your bitcoin, and no company can lose it for you.",
      "You also take on the backup: lose the seed phrase and nobody can recover it.",
      "Many people buy on an exchange, then withdraw to their own wallet for anything they plan to keep.",
    ],
    interestingFact: {
      text: "Bitcoin.org puts it bluntly: nobody, not developers, miners, wallet makers or exchanges, can recover bitcoin lost from a wallet you hold yourself. Leaving it with an exchange swaps that risk for trusting the exchange.",
      source: ORG_KNOW,
    },
    difficultyLevel: "Starter",
    sources: [ORG_KNOW, ORG_WALLETS, ORG_SECURE, WIKI_WALLET],
    publishedStatus: "published",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "t29",
    slug: "buying-bitcoin",
    title: "How does buying bitcoin work?",
    shortTitle: "Buying bitcoin",
    category: "using",
    shortDescription: "The ways people buy bitcoin, the checks they meet and where the costs hide.",
    introduction:
      "People buy bitcoin from exchanges, brokers, other people or machines. Most routes check your identity, and every route costs something, though not always where you expect. This page explains how buying works; it doesn't say what, when or where to buy.",
    image: {
      figure: "where-fees-hide",
      alt: "Interactive: enter an amount and see how fees, the spread and the network fee change the bitcoin you end up with.",
    },
    content: [
      { type: "p", text: "Buying bitcoin means swapping money, such as pounds, naira or dollars, for bitcoin from someone who has it. A business usually sits in the middle and charges for the service. You never need to buy a whole bitcoin: you can buy any amount, down to a few thousand [[satoshi-unit|satoshis]]." },
      { type: "h", text: "In plain English" },
      { type: "p", text: "It works much like buying foreign currency. You can go to a busy market where buyers and sellers post prices (an exchange), a shop with a fixed price (a broker or app), a person (peer to peer), or a machine in the wall (an ATM). The convenient options tend to cost more." },
      { type: "h", text: "The main routes" },
      { type: "list", items: [
        "**Exchanges.** You trade against other people's orders. Fees are usually lower, but there is more to learn.",
        "**Brokers and apps.** You press buy and get a quoted price. Simpler, but the cost is often hidden in the gap between the buying and selling price, called the *spread*.",
        "**Peer to peer.** You buy directly from another person, sometimes through a marketplace that holds funds until both sides confirm. Prices vary, and you must watch for fraud.",
        "**Bitcoin ATMs.** Fast and simple with cash, but typically the most expensive way to buy.",
      ] },
      { type: "h", text: "Where the costs are" },
      { type: "list", items: [
        "**A trading fee,** often a percentage of what you buy.",
        "**The spread,** a slightly worse price than the market's.",
        "**Deposit or card fees** for paying in.",
        "**A withdrawal fee** when you move the bitcoin to your own wallet, which covers the network [[bitcoin-fees|fee]] and sometimes more.",
      ] },
      { type: "p", text: "Try the calculator above. Small percentages add up, and the cheapest-looking route is not always the cheapest once everything is counted." },
      { type: "h", text: "Identity checks" },
      { type: "p", text: "In most countries, businesses that sell bitcoin must check who you are, usually with photo ID and proof of address. These are the same anti-money-laundering rules banks follow. It means the business knows which withdrawals are yours, which matters for [[is-bitcoin-anonymous|privacy]]." },
      { type: "h", text: "After you buy" },
      { type: "p", text: "Bitcoin bought on an exchange sits in a custodial account until you withdraw it. Moving it to a wallet whose keys you hold is [[self-custody|self-custody]]. Send a small test amount first and check it arrives." },
      { type: "p", text: "Buying, selling or spending bitcoin can be taxable, depending on where you live. Check the rules in your country." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“I need a lot of money to start.”** You can buy a small amount. Fixed fees make very small purchases relatively expensive, though.",
        "**“The app's price is the market price.”** Brokers often add a spread on top. Compare the price you are offered with a public price.",
        "**“Someone online can buy it for me if I send them money.”** This is one of the most common [[bitcoin-scams|scams]].",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Look at the total cost,** not the headline fee.",
        "**Expect identity checks** from any regulated business.",
        "**Only spend what you can afford to see fall in value.** The price can move sharply, as covered in [[bitcoin-price|why the price moves so much]].",
      ] },
    ],
    tldr: [
      "People buy from exchanges, brokers and apps, other people, or ATMs. Convenience usually costs more.",
      "Costs hide in trading fees, the spread, deposit fees and withdrawal fees, not just the headline fee.",
      "Most regulated businesses check your identity before you can buy.",
      "Bought bitcoin sits with the business until you withdraw it to your own wallet.",
      "Buying, selling or spending can be taxable depending on where you live.",
    ],
    interestingFact: {
      text: "The UK's financial regulator says crypto is largely unregulated there, so buyers are highly unlikely to be covered by the compensation scheme for failed financial firms.",
      source: FCA_CRYPTO,
    },
    difficultyLevel: "Starter",
    sources: [ORG_BUY, ORG_KNOW, FCA_CRYPTO, HMRC_TAX],
    publishedStatus: "published",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "t30",
    slug: "send-bitcoin",
    title: "How do you send bitcoin?",
    shortTitle: "Sending bitcoin",
    category: "using",
    shortDescription: "Check the address, choose a fee, wait for confirmations. Sent is final.",
    introduction:
      "Sending bitcoin takes three things: the recipient's address, an amount and a fee. Your wallet signs the payment and the network does the rest. There is no undo button, so the checking happens before you press send.",
    image: {
      figure: "payment-journey",
      alt: "Interactive: follow a payment from your wallet to the mempool, into a block, and through its first confirmations.",
    },
    content: [
      { type: "p", text: "A bitcoin payment is a [[bitcoin-transaction|transaction]] your wallet builds and signs with your keys. It spends some of your coins to the recipient's [[bitcoin-address|address]], sends any change back to you, and leaves a little extra as a fee for the miner who includes it in a block." },
      { type: "h", text: "Step by step" },
      { type: "list", ordered: true, items: [
        "**Get the address from the recipient,** usually as a QR code or by copying it. Ask for a fresh one each time.",
        "**Check it.** Compare the first and last several characters on both screens. Some malware swaps addresses on your clipboard.",
        "**Enter the amount.** Watch the unit: BTC, sats and your own currency are easy to mix up.",
        "**Choose a fee.** Higher fees get confirmed sooner when the network is busy. See [[bitcoin-fees|how fees work]].",
        "**Send, then wait.** The payment waits in the {{mempool|mempool}} until a miner includes it in a block, about every ten minutes on average.",
      ] },
      { type: "h", text: "Confirmations" },
      { type: "p", text: "Once a payment is in a block it has one {{confirmation|confirmation}}. Each block added on top adds another. A payment with several confirmations is effectively impossible to reverse. For everyday amounts one is usually enough; for large ones people often wait for six, about an hour." },
      { type: "h", text: "If it is stuck" },
      { type: "p", text: "If you chose a low fee and the network got busy, a payment can sit unconfirmed for hours. Many wallets let you raise the fee afterwards with {{replace-by-fee|replace by fee}}, or the recipient can speed it up with {{cpfp|child pays for parent}}. Until it confirms, it is not final." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“The bank can reverse it.”** There is no bank. Once confirmed, only the recipient can send it back.",
        "**“Fees depend on the amount.”** They depend on the payment's size in bytes and how busy the network is. Sending a fortune can cost the same as sending a coffee.",
        "**“An address is like an account number I can reuse.”** It works, but a fresh address for each payment is better for [[transaction-privacy|privacy]].",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Send a small test first** when paying someone new or moving to a new wallet.",
        "**Check the address on both ends,** character by character at the start and end.",
        "**For small, instant payments,** the [[lightning-network|Lightning Network]] is often cheaper and faster.",
      ] },
    ],
    tldr: [
      "To send bitcoin you need the recipient's address, an amount and a fee.",
      "Check the address before sending: compare the first and last characters on both screens.",
      "The payment waits in the mempool until a miner adds it to a block. Higher fees go first when it's busy.",
      "Each block on top is another confirmation. Once confirmed, there is no undo.",
    ],
    interestingFact: {
      text: "The whitepaper calculates that an attacker's chance of catching up with the honest chain falls exponentially with every block added. Six confirmations, about an hour, later became the common rule of thumb for large payments.",
      source: WIKI_CONF,
    },
    difficultyLevel: "Starter",
    sources: [WIKI_CONF, DEV_TX, ORG_KNOW, ORG_SECURE],
    publishedStatus: "published",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "t31",
    slug: "bitcoin-scams",
    title: "How do Bitcoin scams work?",
    shortTitle: "Scams",
    category: "using",
    shortDescription: "The common patterns, and the one rule that stops most of them: never share your seed phrase.",
    introduction:
      "Bitcoin payments are final and nobody can freeze them, which makes bitcoin attractive to scammers. Most scams don't break any technology. They persuade people to send bitcoin, or to reveal the words that control it.",
    image: {
      figure: "spot-the-scam",
      alt: "Interactive: read five messages and decide which are scams.",
    },
    content: [
      { type: "p", text: "Banks can sometimes stop or reverse a fraudulent payment. Bitcoin can't: once a payment confirms, only the recipient can send it back. Scammers know this. Nearly every scam aims at one of two things: getting you to send bitcoin, or getting your [[seed-phrase|seed phrase]] so they can take it themselves." },
      { type: "h", text: "The common patterns" },
      { type: "list", items: [
        "**Seed phrase phishing.** A fake wallet app, website or pop-up asks you to “verify” or “restore” your wallet by typing your words.",
        "**Fake support.** You ask for help in public and a helpful “agent” messages you privately. Real support never asks for your seed phrase or for payment.",
        "**Giveaways.** “Send 0.1 BTC and we'll send back 0.2.” Often with a famous face or a hacked account. Nobody doubles your money.",
        "**Investment and romance scams.** Someone builds a friendship over weeks, then shows you a trading platform with impressive gains. The platform is fake and withdrawals never work.",
        "**Recovery scams.** After a loss, someone offers to get your bitcoin back for a fee. They can't.",
        "**Impersonation.** Calls or messages claiming to be your bank, the police or the tax office, demanding payment in bitcoin.",
      ] },
      { type: "h", text: "The warning signs" },
      { type: "list", items: [
        "**Urgency.** Act now, before the offer ends, before your account is closed.",
        "**Guaranteed or very high returns.** Real investments don't promise either.",
        "**Secrecy.** Don't tell your bank, your family or anyone else.",
        "**A request for your seed phrase, or for bitcoin as payment** to someone you haven't met.",
      ] },
      { type: "h", text: "One rule covers most of it" },
      { type: "p", text: "Nobody legitimate will ever ask for your seed phrase. Not a wallet maker, not an exchange, not a support agent and not the police. If anyone asks, the conversation is a scam, however convincing it looks." },
      { type: "h", text: "If it happens" },
      { type: "list", items: [
        "**Stop sending.** Scammers often ask for “one more fee” to release funds.",
        "**If your seed phrase was exposed,** move any remaining bitcoin to a new wallet with new words straight away.",
        "**Report it** to the police and your country's fraud reporting service, and to any exchange involved.",
        "**Ignore anyone offering to recover it for a fee.**",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Download wallets only from the maker's official site or app store,** and check the publisher.",
        "**Treat unexpected messages about bitcoin as suspicious,** especially ones that start a conversation.",
        "**Talk to someone you trust** before sending money to anyone you have only met online.",
      ] },
    ],
    tldr: [
      "Bitcoin payments are final, so scams aim to make you send bitcoin or reveal your seed phrase.",
      "Common patterns: fake wallets and support, giveaways that “double” your bitcoin, fake investment platforms and romance scams.",
      "Warning signs: urgency, guaranteed returns, secrecy and requests for bitcoin from strangers.",
      "Nobody legitimate ever asks for your seed phrase. Anyone who does is running a scam.",
    ],
    interestingFact: {
      text: "The UK regulator's ScamSmart guidance boils the warning signs down to a few questions: was the contact unexpected, are you being rushed, does it sound too good to be true, and is the offer supposedly just for you?",
      source: FCA_AVOID,
    },
    difficultyLevel: "Starter",
    sources: [FCA_SCAMSMART, FCA_AVOID, NCSC_PHISHING, ORG_SECURE],
    publishedStatus: "published",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "t32",
    slug: "bitcoin-address",
    title: "What is a Bitcoin address?",
    shortTitle: "Address",
    category: "using",
    shortDescription: "The string you share to get paid. A checksum catches typos before money goes missing.",
    introduction:
      "A Bitcoin address is what you give someone so they can pay you: a string such as bc1q… that your wallet makes from one of your keys. It is safe to share. Wallets make a new one for each payment, and a built-in checksum catches most typing mistakes.",
    image: {
      figure: "address-check",
      alt: "Interactive: change one character of an address and watch the checksum reject it.",
    },
    content: [
      { type: "p", text: "An address describes a lock. When someone pays it, their [[bitcoin-transaction|transaction]] creates a coin that only the matching {{private-key|private key}} can unlock. Sharing an address reveals nothing that lets anyone spend from it." },
      { type: "h", text: "The kinds you will see" },
      { type: "list", items: [
        "**bc1q…** Native SegWit, the most common today. Lower fees, and not case-sensitive, so usually written in lower case.",
        "**bc1p…** Taproot, introduced in 2021. Also lower fees, with more privacy for complex spending conditions.",
        "**3…** An older format often used for {{multisig|multisig}} and wrapped SegWit.",
        "**1…** The original format from 2009. Still valid, but payments from it cost more.",
      ] },
      { type: "p", text: "Any modern wallet can pay any of these. The differences matter mostly for fees and privacy." },
      { type: "h", text: "The checksum" },
      { type: "p", text: "Part of every address is a checksum, a short code calculated from the rest. If one character is wrong, the checksum no longer matches and wallets refuse to send. The bc1 formats ({{bech32|bech32}} and bech32m) are designed to detect any error affecting up to four characters. Try it in the figure above." },
      { type: "p", text: "A checksum can't save you from a valid address that belongs to someone else, though. That is how clipboard malware works: it swaps the address you copied for the scammer's. Always check the address on screen before sending." },
      { type: "h", text: "Why a new address each time" },
      { type: "p", text: "Reusing one address joins every payment to it in public. Anyone who knows the address belongs to you can see everything you have received there. Wallets generate a fresh address for each payment automatically, all from the same [[seed-phrase|seed phrase]], so it costs you nothing." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“An address is my account.”** A wallet controls many addresses. Your balance is the total across all of them.",
        "**“Old addresses stop working.”** They keep working. A fresh one is simply better for privacy.",
        "**“Sharing my address is risky.”** It can't be used to take your bitcoin. It does let someone see payments to it.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Use a new address for every payment you receive.** Your wallet does this for you.",
        "**Check the start and end of an address** before sending, on both screens.",
        "**Never paste an address from an unexpected message.** Get it directly from the person you are paying.",
      ] },
    ],
    tldr: [
      "An address is what you share to get paid. It is made from one of your keys and is safe to share.",
      "Today's common formats start with bc1q or bc1p. Older ones start with 1 or 3.",
      "A checksum catches typos, so wallets refuse a mistyped address.",
      "It can't catch a swapped address, so check the start and end before sending.",
      "Wallets use a fresh address for each payment, which helps privacy.",
    ],
    interestingFact: {
      text: "Bech32 addresses are lower case and avoid the characters 1, b, i and o after the prefix, so they are easier to read aloud and hard to confuse.",
      source: BIP173,
    },
    difficultyLevel: "Starter",
    sources: [WIKI_ADDRESS, BIP173, BIP350, WIKI_REUSE],
    publishedStatus: "published",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "t33",
    slug: "lost-keys",
    title: "What happens if you lose your keys?",
    shortTitle: "Losing your keys",
    category: "using",
    shortDescription: "With the seed phrase, nothing is lost. Without it, nobody can get the bitcoin back.",
    introduction:
      "Losing a phone or a hardware wallet is fine if you still have the seed phrase: restore it and everything comes back. Losing the seed phrase as well means the bitcoin can never be spent again, by you or anyone. Planning the backup is how you avoid that.",
    image: {
      figure: "backup-map",
      alt: "Diagram: what each kind of loss means, from a lost phone to a lost seed phrase.",
    },
    content: [
      { type: "p", text: "The bitcoin itself is never lost: it stays on the ledger. What can be lost is the ability to spend it. Without the {{private-key|keys}}, a coin sits at its address for ever. Nobody, not even the network, can move it." },
      { type: "h", text: "What different losses mean" },
      { type: "list", items: [
        "**You lose the phone or device, but have the seed phrase.** Restore the words in a new wallet. Everything is back.",
        "**You lose the seed phrase, but still have the working device.** Move the bitcoin to a new wallet with a new seed phrase straight away, and back that one up properly.",
        "**You lose both.** The bitcoin can't be recovered.",
        "**Someone else finds or copies the seed phrase.** Treat it as stolen: move the bitcoin to a new wallet before they do.",
      ] },
      { type: "h", text: "A backup that survives" },
      { type: "list", items: [
        "**Write the words down by hand,** on paper or a metal plate that survives fire and water.",
        "**Keep a second copy in a different place,** so one fire, flood or burglary can't take both.",
        "**Store copies where a thief is unlikely to look,** and where they won't be thrown away by mistake.",
        "**Test the backup:** restore it on a spare device or in a wallet's recovery check, before relying on it.",
      ] },
      { type: "p", text: "For larger amounts, some people use {{multisig|multisig}}: a wallet that needs, say, two of three keys. Losing any one key, or having one stolen, then loses nothing." },
      { type: "h", text: "Inheritance" },
      { type: "p", text: "If you die, your family needs to find and use your bitcoin without you. In principle that means leaving clear instructions: which wallets you have, where the backups are and how to use them, without writing the seed phrase in the instructions themselves. Some people keep instructions with a will and the backup elsewhere." },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“The wallet company can reset it.”** For [[self-custody|self-custody]] wallets, the company never had your keys.",
        "**“Lost bitcoin can be recovered with enough computing power.”** Guessing a key or seed phrase is not feasible, which is exactly what keeps your own bitcoin safe.",
        "**“A photo of the words is a backup.”** It is, for anyone who gets into your phone or cloud account too.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Back up before you receive.** Write the words down the moment the wallet shows them.",
        "**Two copies, two places.**",
        "**Tell someone you trust that the backup exists,** even if not where it is.",
      ] },
    ],
    tldr: [
      "The bitcoin never leaves the ledger. What can be lost is the ability to spend it.",
      "Lose a device but keep the seed phrase, and you restore everything.",
      "Lose the seed phrase too, and nobody can ever recover the bitcoin.",
      "Keep two copies of the words, on paper or metal, in different places, and test that they work.",
    ],
    interestingFact: {
      text: "The final word of a 12 or 24-word seed phrase is partly a checksum. If you misremember one word while restoring, most wallets will refuse the phrase instead of quietly opening an empty wallet.",
      source: BIP39,
    },
    difficultyLevel: "Starter",
    sources: [WIKI_SECURING, ORG_SECURE, BIP39, WIKI_SEED],
    publishedStatus: "published",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "t34",
    slug: "hardware-wallet",
    title: "What is a hardware wallet?",
    shortTitle: "Hardware wallet",
    category: "using",
    shortDescription: "A small device that keeps your keys offline and signs payments itself.",
    introduction:
      "A hardware wallet is a small device built for one job: keeping private keys away from internet-connected computers. Your computer or phone prepares a payment, the device signs it, and the keys never leave. It protects against malware. It doesn't protect against a lost seed phrase or a convincing scam.",
    image: {
      figure: "hw-signing",
      alt: "Diagram: the computer builds an unsigned payment, the device checks and signs it, and only the signature travels back.",
    },
    content: [
      { type: "p", text: "Phones and computers run lots of software and connect to the internet all day, so a wallet on them is only as safe as everything else on them. A hardware wallet moves the {{private-key|keys}} onto a separate device with a tiny, focused piece of software and its own screen and buttons." },
      { type: "h", text: "How a payment works" },
      { type: "list", ordered: true, items: [
        "The app on your computer or phone builds the payment, but can't sign it. Many use a standard format called a {{psbt|PSBT}}.",
        "The payment goes to the device by cable, Bluetooth, QR code or memory card.",
        "The device shows the address and amount on its own screen. You check them and confirm with its buttons.",
        "The device signs and sends back only the signature. The app broadcasts the payment.",
      ] },
      { type: "h", text: "What it protects against" },
      { type: "list", items: [
        "**Malware on your computer.** It can't read keys that aren't there.",
        "**Address swapping.** The device's own screen shows where the money is really going, if you check it.",
        "**Theft of the device.** A PIN locks it, and too many wrong guesses usually wipe it. Your seed phrase restores it.",
      ] },
      { type: "h", text: "What it doesn't" },
      { type: "list", items: [
        "**A lost or exposed seed phrase.** The words are still the master key. See [[lost-keys|losing your keys]].",
        "**Being talked into it.** If you confirm a payment to a scammer, the device will sign it. See [[bitcoin-scams|scams]].",
        "**A tampered device.** Buy directly from the maker or an authorised seller, and set it up yourself. Never use a device that arrives with words already written down.",
      ] },
      { type: "h", text: "Common misunderstandings" },
      { type: "list", items: [
        "**“The bitcoin is stored on the device.”** It stays on the ledger. The device holds keys.",
        "**“If the device breaks, my bitcoin is gone.”** Restore the seed phrase on a new device or any compatible wallet.",
        "**“I don't need to check the screen.”** Checking the device's screen is the main point. Your computer's screen can lie.",
      ] },
      { type: "h", text: "What it means for you" },
      { type: "list", items: [
        "**Worth considering once your savings are more than you'd keep in a phone wallet.**",
        "**Generate the seed phrase on the device yourself,** and write it down.",
        "**Always confirm the address on the device's own screen.**",
      ] },
    ],
    tldr: [
      "A hardware wallet is a small device that keeps your keys away from internet-connected computers.",
      "Your computer builds a payment, the device signs it after you check it on its screen, and the keys never leave.",
      "It protects against malware and address swapping, if you check the device's screen.",
      "It doesn't protect a lost or exposed seed phrase, or a payment you're tricked into approving.",
    ],
    interestingFact: {
      text: "The PSBT format lets an unsigned payment travel between apps and devices that don't trust each other, even as a QR code or on a memory card, so some hardware wallets sign without ever being plugged into a computer.",
      source: BIP174,
    },
    difficultyLevel: "Intermediate",
    sources: [WIKI_HW, ORG_SECURE, WIKI_SECURING, DEV_WALLETS],
    publishedStatus: "published",
  },
];
