"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { marks, prepare, queryTokens, search, type SearchDoc } from "@/lib/search";
import { IconArrowRight, IconClose, IconSearch } from "./icons";

const KIND: Record<SearchDoc["kind"], string> = { topic: "Topic", term: "Term", page: "Page" };
const TRY = ["Halving", "Mempool", "Proof of work", "Seed phrase", "Lightning", "Who is Satoshi"];

let cached: Promise<SearchDoc[]> | null = null;
const loadIndex = () =>
  (cached ??= fetch("/search-index.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .catch((e) => {
      cached = null;
      throw e;
    }));

function Marked({ text, tokens }: { text: string; tokens: string[] }) {
  return (
    <>
      {marks(text, tokens).map((m, i) =>
        m.hit ? (
          <mark key={i} className="bg-transparent text-accent">
            {m.text}
          </mark>
        ) : (
          <span key={i}>{m.text}</span>
        ),
      )}
    </>
  );
}

/**
 * Site search. A button in the header, ⌘K / Ctrl+K or "/" opens it.
 * The index (topics, glossary terms, pages) is fetched once, on first open, and searched in the browser.
 */
export function Search() {
  const id = useId();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const [mac, setMac] = useState(true);

  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), []);

  const index = useMemo(() => (docs ? prepare(docs) : null), [docs]);
  const tokens = queryTokens(q);
  const hits = useMemo(() => (index && q.trim() ? search(index, q) : []), [index, q]);

  const show = useCallback(() => {
    setOpen(true);
    setFailed(false);
    loadIndex().then(setDocs, () => setFailed(true));
  }, []);

  // Open and close the native modal dialog with the state.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      input.current?.select();
    } else if (!open && d.open) d.close();
  }, [open]);

  // ⌘K / Ctrl+K anywhere; "/" when you're not typing in something.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) setOpen(false);
        else show();
        return;
      }
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || dialog.current?.open) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      show();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show]);

  useEffect(() => setActive(0), [q]);

  // Keep the active row in view while arrowing through.
  useEffect(() => {
    list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!hits.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % hits.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + hits.length) % hits.length);
    } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      go(hits[active].doc.href);
    }
  };

  const hasQuery = q.trim().length > 0;

  return (
    <>
      <button
        type="button"
        onClick={show}
        onPointerEnter={() => void loadIndex().catch(() => {})}
        aria-label="Search"
        aria-keyshortcuts="Meta+K Control+K /"
        className="press group flex h-10 items-center gap-2 px-1.5 text-ink-2 transition-colors hover:text-ink min-[360px]:px-2 lg:mr-2 lg:w-56 lg:border-[0.5px] lg:border-rule lg:pl-3.5 lg:pr-2 lg:hover:border-ink-3 xl:w-72"
      >
        <IconSearch className="text-[17px] lg:text-[15px]" />
        <span className="hidden text-[14px] text-ink-3 transition-colors group-hover:text-ink-2 lg:inline">
          Search<span className="hidden xl:inline"> topics and terms</span>
        </span>
        <kbd className="meta ml-auto hidden min-w-[2.25rem] border-[0.5px] border-rule px-1.5 py-0.5 text-center text-[11px] text-ink-3 lg:inline-block">
          {mac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>

      <dialog
        ref={dialog}
        aria-label="Search"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && setOpen(false)}
        className="search-dialog fixed inset-x-0 bottom-auto top-3 mx-auto my-0 w-[min(40rem,calc(100vw-24px))] max-w-none bg-transparent p-0 text-ink sm:top-[12vh]"
      >
        <div className="flex max-h-[calc(100dvh-24px)] flex-col border-[0.5px] border-rule bg-paper shadow-float sm:max-h-[72vh]">
          <div className="relative flex shrink-0 items-center border-b-[0.5px] border-rule">
            <IconSearch className="pointer-events-none absolute left-4 text-[18px] text-ink-3" />
            <input
              ref={input}
              type="text"
              role="combobox"
              aria-expanded={hits.length > 0}
              aria-controls={`${id}-list`}
              aria-activedescendant={hits.length ? `${id}-${active}` : undefined}
              aria-autocomplete="list"
              aria-label="Search topics, terms and pages"
              placeholder="Search topics and terms"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              className="h-14 w-full bg-transparent pl-12 pr-14 text-[17px] text-ink outline-none placeholder:text-ink-3"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close search"
              className="press absolute right-2 grid h-10 w-10 place-items-center text-ink-3 hover:text-ink"
            >
              <IconClose className="text-[18px]" />
            </button>
          </div>

          <div className="min-h-0 overflow-y-auto overscroll-contain">
            {hasQuery && hits.length > 0 && (
              <ul ref={list} id={`${id}-list`} role="listbox" aria-label="Results" className="py-2">
                {hits.map((h, i) => (
                  <li key={h.doc.href} id={`${id}-${i}`} data-i={i} role="option" aria-selected={i === active}>
                    <Link
                      href={h.doc.href}
                      tabIndex={-1}
                      onMouseMove={() => i !== active && setActive(i)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                        e.preventDefault();
                        go(h.doc.href);
                      }}
                      className={`relative flex items-center gap-4 px-5 py-3 ${i === active ? "bg-paper-2" : ""}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 w-[2px] bg-accent transition-opacity ${i === active ? "opacity-100" : "opacity-0"}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="meta block truncate text-ink-3">
                          {KIND[h.doc.kind]}
                          {h.doc.where !== "Page" && h.doc.where !== "Glossary" && ` · ${h.doc.where.replace(/^Glossary · /, "")}`}
                        </span>
                        <span className="mt-0.5 block text-[16px] font-medium leading-snug tracking-[-0.01em]">
                          <Marked text={h.doc.title} tokens={tokens} />
                        </span>
                        <span className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-ink-2">
                          <Marked text={h.excerpt} tokens={tokens} />
                        </span>
                      </span>
                      <IconArrowRight className={`shrink-0 text-ink-3 ${i === active ? "opacity-100" : "opacity-0"}`} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {hasQuery && index && hits.length === 0 && (
              <p className="px-5 py-8 text-[15px] leading-relaxed text-ink-2" role="status">
                Nothing for “{q.trim()}”. Try a single word, or browse the{" "}
                <Link href="/glossary" onClick={() => setOpen(false)} className="topic-link">glossary</Link> or the{" "}
                <Link href="/map" onClick={() => setOpen(false)} className="topic-link">map</Link>.
              </p>
            )}

            {hasQuery && !index && (
              <p className="px-5 py-8 text-[15px] text-ink-2" role="status">
                {failed ? "Search couldn’t load. Check your connection and try again." : "Loading…"}
              </p>
            )}

            {!hasQuery && (
              <div className="px-5 py-5">
                <p className="meta text-ink-3">Try</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {TRY.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setQ(t);
                        input.current?.focus();
                      }}
                      className="press border-[0.5px] border-rule px-3 py-1.5 text-[14px] text-ink-2 hover:text-ink bloom"
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <p className="mt-6 text-[14px] leading-relaxed text-ink-2">
                  Or browse{" "}
                  <Link href="/topics" onClick={() => setOpen(false)} className="topic-link">all topics</Link>, the{" "}
                  <Link href="/glossary" onClick={() => setOpen(false)} className="topic-link">glossary</Link> or the{" "}
                  <Link href="/map" onClick={() => setOpen(false)} className="topic-link">map</Link>.
                </p>
              </div>
            )}
          </div>

          <p className="meta hidden shrink-0 gap-5 border-t-[0.5px] border-rule px-5 py-2.5 text-ink-3 [@media(hover:hover)]:flex">
            <span>↑ ↓ to move</span>
            <span>Enter to open</span>
            <span>Esc to close</span>
          </p>
        </div>
      </dialog>
    </>
  );
}
