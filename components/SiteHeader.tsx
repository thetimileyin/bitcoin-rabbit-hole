import Link from "next/link";
import { NavLinks } from "./NavLinks";
import { RabbitMark } from "./RabbitMark";

export function SiteHeader() {
  return (
    <header style={{ viewTransitionName: "site-header" }} className="sticky top-0 z-40 border-b-[0.5px] border-rule bg-paper/90 backdrop-blur-sm supports-[backdrop-filter]:bg-paper/80">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-2 px-3 sm:px-4 md:px-8">
        <Link href="/" className="group flex items-center gap-2.5 py-2" aria-label="Bitcoin Rabbit Hole, home">
          <RabbitMark className="h-6 w-6 shrink-0 transition-transform duration-300 group-hover:rotate-[-8deg]" />
          <span className="hidden whitespace-nowrap text-[15px] font-semibold tracking-[-0.02em] min-[480px]:inline">
            <span className="hidden md:inline">Bitcoin </span>Rabbit Hole
          </span>
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}
