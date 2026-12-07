import type { FigureId, Prediction } from "./types";

/**
 * Guess first, then see. Each interactive figure listed here asks one question
 * before it opens, so the result lands as a surprise or a confirmation.
 */
export const predictions: Partial<Record<FigureId, Prediction>> = {
  "pow-miner": {
    question: "Each extra leading zero makes the puzzle 16 times harder. Roughly how many guesses does a hash with four zeros take?",
    options: ["About 64", "About 4,000", "About 65,000", "About a million"],
    answer: 2,
    explain: "16 × 16 × 16 × 16 = 65,536. Bitcoin's real target needs around twenty zeros, which is why mining takes warehouses of machines.",
  },
  "sha256-live": {
    question: "Change one letter of the input. How much of the hash changes?",
    options: ["One character", "About a quarter", "About half", "None of it"],
    answer: 2,
    explain: "About half of the 256 bits flip, every time. That is the avalanche effect, and it's why nobody can steer a hash toward a chosen result.",
  },
  "genesis-hex": {
    question: "Satoshi hid something inside the very first block. What was it?",
    options: ["Their real name", "A newspaper headline", "A private key", "A poem"],
    answer: 1,
    explain: "A front-page headline from The Times of 3 January 2009. Decode it byte by byte below.",
  },
  "utxo-picker": {
    question: "You need to pay 0.42 BTC. Which way of paying costs the smallest fee?",
    options: ["One big coin", "Several small coins", "It costs the same either way"],
    answer: 0,
    explain: "Fees depend on how many bytes a transaction takes, not on how much it moves. Every extra coin you spend adds bytes, and so adds fee.",
  },
  "halving-scrubber": {
    question: "By 2032, roughly how much of all the bitcoin that will ever exist will have been mined?",
    options: ["About half", "About 75%", "About 90%", "Over 98%"],
    answer: 3,
    explain: "Halving front-loads issuance. After six halvings, more than 98% of all bitcoin exists, and the last coins trickle out for another century.",
  },
  "retarget-sim": {
    question: "Miners suddenly double their computing power. Before the next adjustment, how often do blocks arrive?",
    options: ["Still every 10 minutes", "About every 5 minutes", "About every 20 minutes"],
    answer: 1,
    explain: "Twice the guessing finds blocks twice as fast, until the next adjustment raises the difficulty to match.",
  },
  "ln-router": {
    question: "Your payment to Dave passes through Bob. Can Bob keep the money?",
    options: ["Yes, if he goes offline", "No, the payment completes or fails as a whole", "Only small amounts"],
    answer: 1,
    explain: "Every hop is locked to the same secret. Bob can only claim his incoming payment by forwarding the outgoing one.",
  },
  "payment-journey": {
    question: "You send a payment with the lowest fee you can. What happens to it on a busy day?",
    options: ["It goes in the next block like any other", "It waits until blocks have room for it", "The network rejects it"],
    answer: 1,
    explain: "Miners fill each block with the best-paying transactions first. A low fee waits for a quiet spell, unless you bump it.",
  },
};
