"use client";

import { IconArrowDownRight } from "@/components/icons";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/topics", label: "Topics", always: true },
  { href: "/map", label: "Map", always: true },
  { href: "/contribute", label: "Contribute", always: false },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
      {links.map((l) => {
        const active = pathname === l.href || (l.href === "/topics" && pathname.startsWith("/topics/"));
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`relative px-2 py-3 text-[15px] sm:px-3 transition-colors hover:text-ink ${l.always ? "" : "hidden md:inline-block"} ${
              active ? "text-ink" : "text-ink-2"
            }`}
          >
            {l.label}
            <span
              aria-hidden="true"
              className={`absolute inset-x-2 bottom-2 sm:inset-x-3 h-px bg-ink transition-transform duration-300 ease-[var(--ease-out)] ${
                active ? "scale-x-100" : "scale-x-0"
              }`}
              style={{ transformOrigin: "left" }}
            />
          </Link>
        );
      })}
      <Link
        href="/random"
        className="press group ml-1 flex items-center gap-1.5 whitespace-nowrap bg-ink px-2.5 py-2.5 text-[14px] font-medium text-paper bloom sm:ml-2 sm:px-4"
      >
        <span className="hidden sm:inline">Take me somewhere</span>
        <span className="whitespace-nowrap sm:hidden">Surprise me</span>
        <IconArrowDownRight className="arrow" />
      </Link>
    </nav>
  );
}
