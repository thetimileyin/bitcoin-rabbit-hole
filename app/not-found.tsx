import { IconArrowDownRight } from "@/components/icons";
import Link from "next/link";
import { RandomLink } from "@/components/RandomLink";
import { PageFall } from "@/components/PageFall";

export default function NotFound() {
  return (
    <PageFall>
    <section className="mx-auto flex min-h-[70dvh] max-w-[1400px] flex-col justify-center px-4 md:px-8">
      <p className="kicker text-ink-3">404</p>
      <h1 className="display mt-4 max-w-[14ch] text-[clamp(2.125rem,5vw,4.25rem)]">This hole doesn't go anywhere.</h1>
      <p className="mt-6 max-w-[44ch] font-sans text-xl leading-relaxed text-ink-2">
        The page you were looking for doesn't exist, or it has moved. Try the index, or let chance decide.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/topics" className="press border-[0.5px] border-rule px-5 py-3 bloom">
          Browse all topics
        </Link>
        <RandomLink className="press group bg-ink px-5 py-3 text-paper bloom">
          Take me somewhere <IconArrowDownRight className="arrow" />
        </RandomLink>
      </div>
    </section>
    </PageFall>
  );
}
