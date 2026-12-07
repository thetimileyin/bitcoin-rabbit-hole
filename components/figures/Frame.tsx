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
      className={`scroll-mt-24 border-[0.5px] ${
        tone === "ink" ? "border-[#161513] bg-[#161513] text-[#f2f0ea]" : "border-rule bg-paper-2/70 text-ink"
      }`}
    >
      <div className="p-4 sm:p-6 md:p-8">{children}</div>
      <figcaption
        className={`flex gap-3 border-t-[0.5px] px-4 py-3 text-[13px] leading-snug sm:px-6 md:px-8 ${
          tone === "ink" ? "border-[#f2f0ea]/20 text-[#f2f0ea]/75" : "border-rule text-ink-2"
        }`}
      >
        <span className={`meta shrink-0 pt-px ${tone === "ink" ? "text-[#f2f0ea]/60" : "text-ink-3"}`}>{label}</span>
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
