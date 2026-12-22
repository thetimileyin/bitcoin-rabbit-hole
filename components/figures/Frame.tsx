import type { ReactNode } from "react";

export function FigureFrame({
  caption,
  children,
  tone = "plain",
  label = "Fig.",
  id,
  cell = false,
}: {
  caption: string;
  children: ReactNode;
  tone?: "plain" | "ink";
  label?: string;
  /** Anchor, so other pages can link straight to a figure. */
  id?: string;
  /** Fills a cell of the page grid, which already draws the lines around it. */
  cell?: boolean;
}) {
  return (
    <figure
      id={id}
      className={`@container scroll-mt-24 ${cell ? "" : "border"} ${
        tone === "ink" ? "ink-plate border-[#141414] bg-[#141414]" : "border-rule bg-paper text-ink"
      }`}
    >
      <div className={`px-4 md:px-8 ${cell ? "py-8" : "py-4 sm:p-6 md:p-8"}`}>{children}</div>
      <figcaption
        className={`flex gap-3 border-t px-4 py-3 text-[13px] leading-snug ${cell ? "" : "sm:px-6"} md:px-8 ${
          tone === "ink" ? "border-[#ececec]/20 text-[#ececec]/75" : "border-rule text-ink-2"
        }`}
      >
        <span className={`meta shrink-0 pt-px ${tone === "ink" ? "text-[#ececec]/60" : "text-ink-3"}`}>{label}</span>
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}

/** Small mono label used inside diagrams. */
export function Tag({ children, accent }: { children: ReactNode; accent?: boolean }) {
  return (
    <span className={`meta inline-block ${accent ? "text-accent" : "text-ink-3"}`}>{children}</span>
  );
}
