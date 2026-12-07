"use client";

import { IconArrowDownRight } from "@/components/icons";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DepthLink } from "./Depth";
import { Search } from "./Search";

const links = [
  { href: "/topics", label: "Topics" },
  { href: "/map", label: "Map" },
  // On phones the header has room for four things; Contribute lives in the footer there.
  { href: "/contribute", label: "Contribute", wide: true },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="flex items-center gap-0.5 md:gap-2">
      <DepthLink />
      <Search />
      {links.map((l) => {
        const active = pathname === l.href || (l.href === "/topics" && pathname.startsWith("/topics/"));
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`${"wide" in l ? "hidden sm:block " : ""}relative px-0.5 py-3 text-[13px] transition-colors hover:text-ink min-[360px]:px-1.5 min-[360px]:text-[14px] md:px-3 md:text-[15px] ${
              active ? "text-ink" : "text-ink-2"
            }`}
          >
            {l.label}
            <span
              aria-hidden="true"
              className={`absolute inset-x-0.5 bottom-2 min-[360px]:inset-x-1.5 md:inset-x-3 h-px bg-ink transition-transform duration-300 ease-[var(--ease-out)] ${
                active ? "scale-x-100" : "scale-x-0"
              }`}
              style={{ transformOrigin: "left" }}
            />
          </Link>
        );
      })}
      <Link
        href="/random"
        className="press group ml-1 flex items-center gap-1.5 whitespace-nowrap bg-ink px-1.5 py-2.5 text-[13px] font-medium min-[360px]:px-2 min-[360px]:text-[14px] text-paper bloom md:ml-2 md:px-4"
      >
        <span className="hidden md:inline">Take me somewhere</span>
        <span className="whitespace-nowrap md:hidden">Surprise me</span>
        <IconArrowDownRight className="arrow hidden min-[360px]:inline-block" />
      </Link>
    </nav>
  );
}
