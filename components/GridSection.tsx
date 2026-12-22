import type { ReactNode } from "react";

/**
 * A home page section drawn as cells of one connected grid: no gaps and no floating boxes.
 * Neighbours share a single line, and text keeps the header's left edge. See `.frame` in globals.css.
 */
export function GridSection({
  id,
  label,
  title,
  aside,
  children,
}: {
  id: string;
  label: string;
  title: ReactNode;
  /** A second cell beside the heading. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="frame border-t border-rule">
      <header className="grid lg:grid-cols-12">
        <div className={`min-w-0 px-4 py-10 md:px-8 md:py-14 ${aside ? "lg:col-span-8" : "lg:col-span-12"}`}>
          <p className="kicker stamp">{label}</p>
          <h2 id={id} className="display mt-4 max-w-[22ch] text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.04]">
            {title}
          </h2>
        </div>
        {aside && (
          <div className="flex min-w-0 flex-col border-t border-rule lg:col-span-4 lg:border-l lg:border-t-0">{aside}</div>
        )}
      </header>
      <div className="border-t border-rule">{children}</div>
    </section>
  );
}
