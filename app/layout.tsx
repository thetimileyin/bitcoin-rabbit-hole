import type { Metadata, Viewport } from "next";
import { Inter_Tight, Schibsted_Grotesk } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BloomPointer } from "@/components/BloomPointer";
import { DepthShade } from "@/components/Depth";
import { RandomTopics } from "@/components/RandomLink";
import { getPublishedTopics } from "@/lib/content";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// Two faces only: Schibsted Grotesk for headlines, Inter Tight for everything else.
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", display: "swap", style: ["normal", "italic"] });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-schibsted", display: "swap" });

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // No canonical here: pages set their own, so none inherits the home page's.
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_GB", title: SITE_NAME, description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: SITE_DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f0ea" },
    { media: "(prefers-color-scheme: dark)", color: "#181818" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${interTight.variable} ${schibsted.variable}`}>
      <body className="grain min-h-[100dvh] bg-paper text-ink antialiased">
        <RandomTopics slugs={getPublishedTopics().map((t) => t.slug)}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <BloomPointer />
        <DepthShade />
        </RandomTopics>
      </body>
    </html>
  );
}
