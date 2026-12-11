"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Prediction } from "@/content/types";
import { IconCheck, IconClose } from "@/components/icons";

/**
 * Guess first, then see. Shows one question in place of the figure; picking an
 * answer (or skipping) reveals the figure, with the verdict kept above it.
 */
export function Predict({ prediction, children }: { prediction: Prediction; children: ReactNode }) {
  const id = useId();
  const [guess, setGuess] = useState<number | null>(null);
  const [skipped, setSkipped] = useState(false);
  const verdictRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const open = guess !== null || skipped;
  const right = guess === prediction.answer;

  // The options disappear once answered, so move focus to the verdict that replaces them.
  useEffect(() => {
    if (guess !== null) verdictRef.current?.focus();
    else if (skipped) bodyRef.current?.focus();
  }, [guess, skipped]);

  if (!open) {
    return (
      <div role="group" aria-labelledby={`${id}-q`}>
        <p className="kicker text-accent">Guess first</p>
        <p id={`${id}-q`} className="mt-2 max-w-[44ch] text-[1.25rem] font-semibold leading-snug tracking-[-0.02em] @2xl:text-[1.375rem]">
          {prediction.question}
        </p>
        <ul className="mt-5 grid gap-2 @xl:grid-cols-2">
          {prediction.options.map((o, i) => (
            <li key={o}>
              <button
                type="button"
                onClick={() => setGuess(i)}
                className="press flex min-h-12 w-full items-center border-[0.5px] border-rule bg-paper px-4 py-3 text-left text-[15px] transition-colors hover:bg-paper-2"
              >
                {o}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setSkipped(true)} className="meta mt-4 py-2 text-ink-3 hover:text-accent">
          Skip the guess
        </button>
      </div>
    );
  }

  return (
    <div>
      {guess !== null && (
        <div
          ref={verdictRef}
          tabIndex={-1}
          className="quiz-step mb-6 flex gap-3 border-b-[0.5px] border-rule pb-5 outline-none"
          aria-live="polite"
        >
          <span
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center ${right ? "bg-accent text-on-accent" : "border-[0.5px] border-rule text-ink-3"}`}
            aria-hidden="true"
          >
            {right ? <IconCheck /> : <IconClose />}
          </span>
          <div className="min-w-0">
            <p className="text-[15px] font-medium">
              {right ? "You called it." : `Not quite: ${prediction.options[prediction.answer].toLowerCase()}.`}
              <span className="font-normal text-ink-3"> You guessed “{prediction.options[guess]}”.</span>
            </p>
            <p className="mt-1 text-[14px] leading-relaxed text-ink-2">{prediction.explain}</p>
          </div>
        </div>
      )}
      <div ref={bodyRef} tabIndex={-1} className="quiz-step outline-none">
        {children}
      </div>
    </div>
  );
}
