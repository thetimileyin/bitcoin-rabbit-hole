import type { ReactNode } from "react";

export function FigureFrame({
  caption,
  children,
  tone = "plain",
  label = "Fig.",
  id,
}: {
  caption: string;
  children: ReactNode;
  tone?: "plain" | "ink";
  label?: string;
  /** Anchor, so other pages can link straight to a figure. */
  id?: string;
}) {
  return (
    <figure
      id={id}
      className={`@container scroll-mt-24 border-[3px] ${
        tone === "ink" ? "hard-accent border-[#141414] bg-[#141414] text-[#ececec]" : "hard border-rule bg-paper text-ink"
      }`}
    >
      <div className="p-4 sm:p-6 md:p-8">{children}</div>
      <figcaption
        className={`flex gap-3 border-t-2 px-4 py-3 text-[13px] leading-snug sm:px-6 md:px-8 ${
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
