import type { Metadata } from "next";
import Link from "next/link";
import { PageFall } from "@/components/PageFall";
import { GridSection } from "@/components/GridSection";
import { StartButton, StartList } from "@/components/StartPath";
import { FallFurther } from "@/components/TopicParts";
import { IconArrowRight } from "@/components/icons";
import { getTopic, readingTime } from "@/lib/content";
import { PATH_DOORS, START_PATH } from "@/lib/path";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Start here",
  description: "Bitcoin from zero in ten short stops: what it is, wallets, buying, sending, fees and scams.",
  path: "/start",
});

export default function StartPage() {
  const stops = START_PATH.map((slug) => {
    const t = getTopic(slug);
    if (!t) throw new Error(`Start path: unknown topic ${slug}`);
    return { slug, title: t.title, summary: t.shortDescription, minutes: readingTime(t) };
  });
  const total = stops.reduce((n, s) => n + s.minutes, 0);
  const doors = PATH_DOORS.map((slug) => {
    const topic = getTopic(slug)!;
    return { topic, note: topic.shortDescription };
  });

  return (
    <PageFall>
      <div className="frame-end">
        <div className="frame">
          <header className="px-4 py-12 md:px-8 md:py-16">
            <p className="kicker settle text-accent">Start here</p>
            <h1 className="display settle mt-5 max-w-[14ch] text-[clamp(2.25rem,6.5vw,5.5rem)] leading-[0.98]">
              Bitcoin from zero, in ten stops.
            </h1>
            <p className="settle-2 mt-8 max-w-[44ch] text-pretty text-[1.25rem] leading-[1.45] text-ink-2 md:text-[1.5rem]">
              What it is, how to hold it, how to buy and send it, and how to spot a scam. About {total} minutes, in order.
            </p>
            <StartButton stops={stops} />
          </header>
          <StartList stops={stops} />
          <Link
            href="/play/wallet"
            className="group flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-rule bg-ink px-4 py-6 text-paper md:px-8 md:py-8"
          >
            <span>
              <span className="display block text-[1.25rem] md:text-[1.5rem]">Try it hands-on</span>
              <span className="mt-1 block text-[15px] opacity-80">A practice wallet: make one, back it up, receive, send, and face a scam.</span>
            </span>
            <span className="flex items-center gap-2 font-mono text-[14px] font-bold uppercase">
              Open the practice wallet <IconArrowRight className="arrow" />
            </span>
          </Link>
        </div>

        <GridSection id="after" label="After that" title="Three ways down.">
          <FallFurther suggestions={doors} />
        </GridSection>
      </div>
    </PageFall>
  );
}
