import { IconArrowRight } from "@/components/icons";
import Link from "next/link";
import { RandomLink } from "@/components/RandomLink";
import { getCategories } from "@/lib/content";

export function SiteFooter() {
  const categories = getCategories();
  return (
    <footer className="mt-16 border-t-[0.5px] border-rule md:mt-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 py-14 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <p className="display text-3xl md:text-4xl">
            Curated, not generated.
          </p>
          <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink-2">
            Every topic is written by hand, checked against primary sources such as the whitepaper,
            developer documentation and protocol specifications, and linked to its references.
          </p>
          <Link href="/contribute" className="group mt-5 inline-flex items-center gap-2 text-[15px] font-medium hover:text-accent">
            Spotted a mistake? Help fix it <IconArrowRight className="arrow" />
          </Link>
        </div>
        <nav aria-label="Categories" className="md:col-span-3 md:col-start-8">
          <h2 className="meta text-ink-3">Categories</h2>
          <ul className="mt-4 space-y-2 text-[15px]">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/topics#${c.id}`} className="topic-link no-underline hover:underline">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Explore" className="md:col-span-2 md:col-start-11">
          <h2 className="meta text-ink-3">Explore</h2>
          <ul className="mt-4 space-y-2 text-[15px]">
            <li><Link className="topic-link no-underline hover:underline" href="/start">Start here</Link></li>
            <li><Link className="topic-link no-underline hover:underline" href="/topics">All topics</Link></li>
            <li><Link className="topic-link no-underline hover:underline" href="/map">Exploration map</Link></li>
            <li><Link className="topic-link no-underline hover:underline" href="/glossary">Glossary</Link></li>
            <li><RandomLink className="topic-link no-underline hover:underline">Take me somewhere</RandomLink></li>
            <li><Link className="topic-link no-underline hover:underline" href="/play/wallet">Practice wallet</Link></li>
            <li><Link className="topic-link no-underline hover:underline" href="/play">Find the thread</Link></li>
            <li><Link className="topic-link no-underline hover:underline" href="/fall">Your fall</Link></li>
            <li><Link className="topic-link no-underline hover:underline" href="/contribute">Contribute</Link></li>
          </ul>
        </nav>
      </div>
      <div className="mx-auto max-w-[1400px] px-4 pb-10 md:px-8">
        <p className="meta text-ink-3">
          An independent educational project. Not financial advice.
        </p>
      </div>
    </footer>
  );
}
