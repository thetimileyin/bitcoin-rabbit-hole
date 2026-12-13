import type { Metadata } from "next";
import { PageFall } from "@/components/PageFall";
import { PracticeWallet } from "@/components/PracticeWallet";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Practice wallet",
  description: "Make a Bitcoin wallet, back it up, receive, send and spot a scam, with practice sats and practice words.",
  path: "/play/wallet",
});

export default function PracticeWalletPage() {
  return (
    <PageFall>
      <PracticeWallet />
    </PageFall>
  );
}
