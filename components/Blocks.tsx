import { IconArrowUpRight } from "@/components/icons";
import type { Block } from "@/content/types";
import { RichText } from "./RichText";
import { Figure } from "./figures/Figure";

/** Renders a topic's body. Each block type has its own typographic treatment. An intro, when given, opens it with the drop cap. */
export function Blocks({ blocks, intro }: { blocks: Block[]; intro?: string }) {
  return (
    <div className="prose-body">
      {intro && <BlockView block={{ type: "p", text: intro }} first />}
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} first={!intro && i === 0} />
      ))}
    </div>
  );
}

function BlockView({ block: b, first }: { block: Block; first: boolean }) {
  switch (b.type) {
    case "p":
      return (
        <p className={`mt-5 ${first ? "first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-display first-letter:text-[3.6em] first-letter:font-extrabold first-letter:leading-[0.8]" : ""}`}>
          <RichText text={b.text} />
        </p>
      );
    case "h":
      return (
        <h2 className="display mt-14 text-[1.75rem] md:text-[2.125rem]">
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
                <span aria-hidden="true" className="pt-[0.35em] font-sans tabular-nums text-[0.7em] text-ink-3">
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
        <figure className="my-12 border-l-2 border-accent pl-6">
          {/* Instrument Serif, with the opening quote mark hung outside the text edge. */}
          <blockquote className="font-serif text-[1.875rem] italic leading-[1.12] -indent-[0.42em] text-pretty md:text-[2.375rem]">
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
        <div className="my-10 grid gap-[0.5px] bg-rule font-sans sm:grid-cols-2">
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
        // Date column, then the rail centred in the gap so the date and the text sit the same distance from it.
        // Markers line up with the middle of the first line of text (py-3 + half of a 26px line).
        <ol className="relative my-10 font-sans">
          <span aria-hidden="true" className="absolute bottom-[25px] left-[calc(6.5rem+1.25rem)] top-[25px] hidden w-[0.5px] bg-rule sm:block" />
          {b.events.map((e, i) => (
            <li key={i} className="relative grid gap-1 py-3 sm:grid-cols-[6.5rem_1fr] sm:gap-10">
              <span className="font-sans tabular-nums text-[13px] leading-[26px] text-ink-3 sm:text-right">{e.date}</span>
              <span aria-hidden="true" className="absolute left-[calc(6.5rem+1.25rem-3.5px)] top-[21.5px] hidden h-[7px] w-[7px] bg-ink sm:block" />
              <span className="text-[16px] leading-[26px]">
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
          <span className="break-all font-sans tabular-nums text-[15px] text-ink-2">{b.text}</span>
        </div>
      );
    case "figure":
      return (
        <div className="my-12 font-sans">
          <Figure id={b.figure} caption={b.caption} />
        </div>
      );
  }
}
