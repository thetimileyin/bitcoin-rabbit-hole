"use client";

import { IconArrowDownRight, IconArrowRight, IconClose, IconMenu } from "@/components/icons";

import Link from "next/link";
import { RandomLink } from "@/components/RandomLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DepthLink, useDepth } from "./Depth";
import { Search } from "./Search";

const links: { href: string; label: string; wide?: boolean }[] = [
  { href: "/start", label: "Start here" },
  { href: "/topics", label: "Topics" },
  { href: "/map", label: "Map" },
  // Shown from wide screens up; the menu and footer carry it below that.
  { href: "/contribute", label: "Contribute", wide: true },
];

const isActive = (pathname: string, href: string) =>
  pathname === href || (href === "/topics" && pathname.startsWith("/topics/"));

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="flex items-center gap-0.5 md:gap-2">
      <DepthLink />
      <Search />
      {links.map((l) => {
        const active = isActive(pathname, l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`relative hidden whitespace-nowrap px-3 py-3 text-[15px] transition-colors hover:text-ink ${l.wide ? "xl:block" : "md:block"} ${active ? "text-ink" : "text-ink-2"}`}
          >
            {l.label}
            <span
              aria-hidden="true"
              className={`absolute inset-x-3 bottom-2 h-px bg-ink transition-transform duration-300 ease-[var(--ease-out)] ${
                active ? "scale-x-100" : "scale-x-0"
              }`}
              style={{ transformOrigin: "left" }}
            />
          </Link>
        );
      })}
      <RandomLink
        className="press group ml-1 flex items-center gap-1.5 whitespace-nowrap bg-ink px-2 py-2.5 text-[13px] font-medium text-paper bloom min-[360px]:text-[14px] md:ml-2 md:px-4"
      >
        {/* The short label on phones, where the header has little room. */}
        <span className="md:hidden">Surprise me</span>
        <span className="hidden md:inline">Take me somewhere</span>
        <IconArrowDownRight className="arrow" />
      </RandomLink>
      <MobileMenu pathname={pathname} />
    </nav>
  );
}

/** Below md the section links live behind a menu button; the panel covers the page under the header. */
function MobileMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const depth = useDepth();

  useEffect(() => setMounted(true), []);

  // Any navigation closes it.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    // Focus the panel, not its first link, so a tap shows no focus ring; Tab then reaches the links.
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    // Widening past md hides the button, so the panel must not stay open.
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const items = [...links, ...(depth > 0 ? [{ href: "/fall", label: "Your fall", note: `${depth} deep` }] : [])];

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? "Close menu" : "Menu"}
        onClick={() => setOpen((o) => !o)}
        className="press -mr-1.5 ml-0.5 grid h-10 w-10 place-items-center text-ink transition-colors hover:text-ink-2 md:hidden"
      >
        {open ? <IconClose className="text-[20px]" /> : <IconMenu className="text-[20px]" />}
      </button>
      {mounted &&
        open &&
        createPortal(
          // The header has a backdrop blur, which would trap a fixed panel inside it, so this renders at the root.
          <div
            ref={panel}
            id="site-menu"
            tabIndex={-1}
            aria-label="Menu"
            className="menu-in outline-none fixed inset-x-0 bottom-0 top-16 z-[39] overflow-y-auto bg-paper md:hidden"
          >
            <ul className="px-4 pt-2">
              {items.map((l) => {
                const active = isActive(pathname, l.href);
                return (
                  <li key={l.href} className="border-b-[0.5px] border-rule">
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className="group flex items-center justify-between gap-4 py-5 text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-ink"
                    >
                      <span className="flex items-baseline gap-3">
                        {l.label}
                        {"note" in l && <span className="meta text-ink-3">{l.note}</span>}
                        {active && <span className="h-1.5 w-1.5 -translate-y-1 rounded-full bg-accent" aria-hidden="true" />}
                      </span>
                      <IconArrowRight className="text-[1.25rem] text-ink-3 transition-transform group-hover:translate-x-1 group-hover:text-ink" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>,
          document.body,
        )}
    </>
  );
}
