import type { Metadata } from "next";
import Link from "next/link";
import { PageFall } from "@/components/PageFall";
import { Still } from "@/components/Still";
import { StartList } from "@/components/StartPath";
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
  const doors = PATH_DOORS.map((slug) => getTopic(slug)!);

  return (
    <PageFall>
      <section className="mx-auto max-w-[1400px] px-4 pb-10 pt-14 md:px-8 md:pt-24">
        <p className="kicker settle text-accent">Start here</p>
        <h1 className="display settle mt-5 max-w-[14ch] text-[clamp(2.25rem,6.5vw,5.5rem)] leading-[0.98]">
          Bitcoin from zero, in ten stops.
        </h1>
        <p className="settle-2 mt-8 max-w-[44ch] text-pretty text-[1.25rem] leading-[1.45] text-ink-2 md:text-[1.5rem]">
          What it is, how to hold it, how to buy and send it, and how to spot a scam. About {total} minutes, in order.
        </p>
        <StartList stops={stops} />
        <Link
          href="/play/wallet"
          className="group mt-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-[0.5px] border-rule bg-paper-2 p-5 hover:border-ink-3 md:p-6"
        >
          <span>
            <span className="block text-[1.125rem] font-semibold tracking-[-0.01em] group-hover:text-accent">Try it hands-on</span>
            <span className="mt-1 block text-[15px] text-ink-2">
              A practice wallet: make one, back it up, receive, send, and face a scam.
            </span>
          </span>
          <span className="flex items-center gap-2 text-[15px]">
            Open the practice wallet <IconArrowRight className="arrow" />
          </span>
        </Link>
      </section>

      <section aria-labelledby="after" className="mx-auto mt-10 max-w-[1400px] px-4 md:mt-16 md:px-8">
        <div className="border-t-[0.5px] border-rule pt-5">
          <p className="kicker text-accent">After that</p>
          <h2 id="after" className="display mt-3 text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.04]">
            Three ways down.
          </h2>
        </div>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {doors.map((d) => (
            <li key={d.slug}>
              <Link href={`/topics/${d.slug}`} className="group flex h-full flex-col justify-between gap-8 border-[0.5px] border-rule p-6 hover:border-ink-3">
                <span>
                  <Still slug={d.slug} sizes="(min-width: 768px) 30vw, 90vw" className="mb-6" />
                  <span className="block text-[1.375rem] font-semibold tracking-[-0.02em] group-hover:text-accent">{d.title}</span>
                  <span className="mt-2 block text-[15px] leading-snug text-ink-2">{d.shortDescription}</span>
                </span>
                <IconArrowRight className="arrow" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageFall>
  );
}
