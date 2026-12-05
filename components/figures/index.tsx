import type { FigureId } from "@/content/types";
import type { ComponentType } from "react";
import * as D from "./diagrams";
import * as C from "./charts";
import * as I from "./interactive";

export const FIGURES: Record<FigureId, ComponentType> = {
  "bitcoin-overview": D.BitcoinOverview,
  "sats-scale": D.SatsScale,
  "node-network": D.NodeNetwork,
  "mining-loop": D.MiningLoop,
  "pow-miner": I.PowMiner,
  "hashrate-scale": D.HashrateScale,
  "difficulty-epochs": D.DifficultyEpochs,
  "pool-shares": D.PoolShares,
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
  "genesis-hex": D.GenesisHex,
  "pizza-ledger": D.PizzaLedger,
};

/** Figures that read best on a dark "artefact" panel in both themes. */
export const INK_FIGURES = new Set<FigureId>(["genesis-hex"]);

/** Interactive figures get a different label so people know to touch them. */
export const INTERACTIVE_FIGURES = new Set<FigureId>(["pow-miner", "sha256-live", "channel-balance"]);
