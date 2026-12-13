import type { FigureId } from "@/content/types";
import type { ComponentType } from "react";
import * as D from "./diagrams";
import * as C from "./charts";
import * as E from "./explorers";
import * as I from "./interactive";
import * as T from "./toys";
import * as P from "./photos";
import * as U from "./using";
import { LiveNetworkFigure } from "@/components/LivePulse";

export const FIGURES: Record<FigureId, ComponentType> = {
  "bitcoin-overview": D.BitcoinOverview,
  "sats-scale": E.SatsConverter,
  "node-network": D.NodeNetwork,
  "mining-loop": D.MiningLoop,
  "pow-miner": I.PowMiner,
  "hashrate-scale": E.HashrateLadder,
  "difficulty-epochs": D.DifficultyEpochs,
  "pool-shares": E.PoolPayouts,
  "purchasing-power": C.PurchasingPower,
  "supply-curve": C.SupplyCurve,
  "chain-of-blocks": D.ChainOfBlocks,
  "sha256-live": I.Sha256Live,
  "utxo-flow": D.UtxoFlow,
  "tx-anatomy": D.TxAnatomy,
  "privacy-spectrum": D.PrivacySpectrum,
  "coinjoin-mix": D.CoinjoinMix,
  "common-input": D.CommonInput,
  "ln-route": D.LnRoute,
  "invoice-anatomy": D.InvoiceAnatomy,
  "channel-balance": I.ChannelBalance,
  "genesis-hex": T.GenesisDecoder,
  "pizza-ledger": D.PizzaLedger,
  "utxo-picker": T.UtxoPicker,
  "halving-scrubber": T.HalvingScrubber,
  "retarget-sim": T.RetargetSim,
  "ln-router": T.LnRouter,
  "payment-journey": T.PaymentJourney,
  "live-network": LiveNetworkFigure,
  "whitepaper-page": D.WhitepaperPage,
  "note-promise": D.NotePromise,
  "supply-growth": C.SupplyGrowth,
  "pizza-plaque": P.PizzaPlaque,
  "keys-not-coins": U.KeysNotCoins,
  "seed-to-keys": U.SeedToKeys,
  "custody-compare": U.CustodyCompare,
  "where-fees-hide": U.WhereFeesHide,
  "spot-the-scam": U.SpotTheScam,
  "address-check": U.AddressCheck,
  "fee-queue": U.FeeQueue,
  "key-pair": U.KeyPair,
  "backup-map": U.BackupMap,
  "hw-signing": U.HwSigning,
  "price-drivers": U.PriceDrivers,
  "coin-compare": U.CoinCompare,
};

/** Figures that read best on a dark "artefact" panel in both themes. */
export const INK_FIGURES = new Set<FigureId>(["genesis-hex"]);

/** Photographs are labelled as photos, not figures. */
export const PHOTO_FIGURES = new Set<FigureId>(["pizza-plaque"]);

/** Interactive figures get a different label so people know to touch them. */
export const INTERACTIVE_FIGURES = new Set<FigureId>([
  "pow-miner",
  "sha256-live",
  "channel-balance",
  "genesis-hex",
  "utxo-picker",
  "halving-scrubber",
  "retarget-sim",
  "ln-router",
  "payment-journey",
  "purchasing-power",
  "supply-curve",
  "supply-growth",
  "sats-scale",
  "hashrate-scale",
  "pool-shares",
  "where-fees-hide",
  "spot-the-scam",
  "address-check",
]);
