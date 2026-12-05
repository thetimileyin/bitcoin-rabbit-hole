import { IconArrowUpRight } from "@/components/icons";
import type { Block } from "@/content/types";
import { RichText } from "./RichText";
import { FigureFrame } from "./figures/Frame";
import { FIGURES, INK_FIGURES, INTERACTIVE_FIGURES } from "./figures";

/** Renders a topic's body. Each block type has its own typographic treatment. */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-serif">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} first={i === 0} />
      ))}
    </div>
  );
}

function BlockView({ block: b, first }: { block: Block; first: boolean }) {
  switch (b.type) {
    case "p":
      return (
        <p className={`mt-5 ${first ? "first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-sans first-letter:text-[3.6em] first-letter:font-semibold first-letter:leading-[0.8] first-letter:tracking-tight" : ""}`}>
          <RichText text={b.text} />
        </p>
      );
    case "h":
      return (
        <h2 className="mt-14 font-sans text-[1.5rem] font-semibold leading-tight tracking-[-0.025em] md:text-[1.75rem]">
          <RichText text={b.text} />
        </h2>
      );
    case "list": {
      const Tag = b.ordered ? "ol" : "ul";
      return (
        <Tag className="mt-5 space-y-3">
          {b.items.map((item, i) => (
            <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-1">
              {b.ordered ? (
                <span aria-hidden="true" className="pt-[0.35em] font-mono text-[0.7em] text-ink-3">
                  {String(i + 1).padStart(2, "0")}
                </span>
              ) : (
                <span aria-hidden="true" className="mt-[0.68em] h-[5px] w-[5px] bg-ink" />
              )}
              <span>
                <RichText text={item} />
              </span>
            </li>
          ))}
        </Tag>
      );
    }
    case "quote":
      return (
        <figure className="my-12 border-l-2 border-accent pl-6 md:-ml-[1.625rem]">
          <blockquote className="font-serif text-[1.5rem] italic leading-snug tracking-[-0.01em] md:text-[1.75rem]">
            “{b.text}”
          </blockquote>
          <figcaption className="meta mt-4 text-ink-3">
            {b.href ? (
              <a href={b.href} target="_blank" rel="noreferrer" className="hover:text-accent">
                {b.cite} <IconArrowUpRight />
              </a>
            ) : (
              b.cite
            )}
          </figcaption>
        </figure>
      );
    case "compare":
      return (
        <div className="my-10 grid gap-[0.5px] bg-rule font-sans sm:grid-cols-2 md:-mx-8">
          {b.columns.map((c) => (
            <div key={c.title} className="bg-paper p-5 md:p-6">
              <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{c.title}</h3>
              <ul className="mt-4 space-y-3">
                {c.points.map((p, i) => (
                  <li key={i} className="border-t-[0.5px] border-rule pt-3 text-[15px] leading-relaxed text-ink-2">
                    <RichText text={p} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    case "timeline":
      return (
        <ol className="relative my-10 font-sans">
          <span aria-hidden="true" className="absolute bottom-2 left-[7.25rem] top-2 hidden w-[0.5px] bg-rule sm:block" />
          {b.events.map((e, i) => (
            <li key={i} className="relative grid gap-1 py-3 sm:grid-cols-[7rem_1fr] sm:gap-8">
              <span className="font-mono text-[13px] text-ink-3 sm:pt-[3px] sm:text-right">{e.date}</span>
              <span aria-hidden="true" className="absolute left-[7rem] top-[1.15rem] hidden h-2 w-2 bg-ink sm:block" />
              <span className="text-[16px] leading-relaxed">
                <RichText text={e.text} />
              </span>
            </li>
          ))}
        </ol>
      );
    case "definition":
      return (
        <div className="my-8 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-y-[0.5px] border-rule py-4 font-sans">
          <span className="text-[1.25rem] font-semibold tracking-[-0.02em]">{b.term}</span>
          <span className="break-all font-mono text-[15px] text-ink-2">{b.text}</span>
        </div>
      );
    case "figure": {
      const F = FIGURES[b.figure];
      return (
        <div className="my-12 font-sans md:-mx-8">
          <FigureFrame
            caption={b.caption}
            tone={INK_FIGURES.has(b.figure) ? "ink" : "plain"}
            label={INTERACTIVE_FIGURES.has(b.figure) ? "Try it" : "Fig."}
          >
            <F />
          </FigureFrame>
        </div>
      );
    }
  }
}
