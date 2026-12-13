import type { ReactNode } from "react";

/**
 * The one scaffold every editorial section uses, so the page reads as a system:
 * a hairline rule, a small uppercase label, the heading directly beneath it
 * (with an optional action beside it), then the content below.
 * Everything shares one left edge.
 */
export function Section({
  id,
  label,
  title,
  aside,
  children,
  center,
}: {
  id: string;
  label?: string;
  /** Omit when the heading lives inside the content (it must then carry `id`). */
  title?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
  /** Stack and centre the heading and action, for closing calls to action. */
  center?: boolean;
}) {
  return (
    <section aria-labelledby={id} className="mx-auto mt-16 max-w-[1400px] px-4 md:mt-32 md:px-8">
      <header className="border-t-[0.5px] border-rule pt-5">
        <div
          className={
            center
              ? "flex flex-col items-center gap-y-8 py-6 text-center md:py-10"
              : "flex flex-wrap items-end justify-between gap-x-10 gap-y-6 lg:flex-nowrap"
          }
        >
          <div className="min-w-0">
            {label && <p className="kicker text-accent">{label}</p>}
            {title && (
              <h2 id={id} className={`display ${label ? "mt-3" : ""} max-w-[22ch] text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.04] ${center ? "mx-auto text-balance" : ""}`}>
                {title}
              </h2>
            )}
          </div>
          {aside && <div className="min-w-0 lg:shrink-0">{aside}</div>}
        </div>
      </header>
      {children && <div className="mt-10 md:mt-12">{children}</div>}
    </section>
  );
}
