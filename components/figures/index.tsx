import type { FigureId } from "@/content/types";
import type { ComponentType } from "react";
import * as D from "./diagrams";
import * as C from "./charts";
import * as E from "./explorers";
import * as I from "./interactive";
import * as T from "./toys";
import * as P from "./photos";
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
]);
