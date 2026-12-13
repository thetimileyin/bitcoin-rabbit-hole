"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IconArrowDownRight, IconClose } from "@/components/icons";
import { INTERESTS, LEVELS, readCompass, writeCompass, type Interest, type Level } from "@/lib/compass";

/**
 * Two quick questions before the first "Fall in": how much you know, and what you are
 * curious about. Both are optional; "Skip, surprise me" skips them and keeps the pick fully random.
 */
export function RandomQuestions({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [level, setLevel] = useState<Level | null>(null);
  const [interests, setInterests] = useState<Interest[]>([]);

  // Open and close the native modal with the state, starting from any earlier answers.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      const saved = readCompass();
      setLevel(saved?.level ?? null);
      setInterests(saved?.interests ?? []);
      d.showModal();
    } else if (!open && d.open) d.close();
  }, [open]);

  const toggle = (i: Interest) => setInterests((xs) => (xs.includes(i) ? xs.filter((x) => x !== i) : [...xs, i]));

  const finish = (answers: { level: Level | null; interests: Interest[] }) => {
    writeCompass(answers);
    onDone();
  };

  const card =
    "group/opt relative flex cursor-pointer flex-col gap-0.5 border-[0.5px] border-rule px-3.5 py-3 sm:gap-1 sm:p-4 transition-colors duration-150 hover:border-ink-3 has-[:checked]:border-ink has-[:checked]:bg-paper-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent";

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      className="search-dialog fixed inset-x-0 bottom-auto top-3 mx-auto my-0 w-[min(46rem,calc(100vw-24px))] max-w-none bg-transparent p-0 text-ink sm:top-[10vh]"
    >
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          finish({ level, interests });
        }}
        className="flex max-h-[calc(100dvh-24px)] flex-col overflow-y-auto border-[0.5px] border-rule bg-paper shadow-float sm:max-h-[80vh]"
      >
        <div className="flex items-start justify-between gap-6 p-5 pb-0 md:p-7 md:pb-0">
          <div>
            <p className="kicker text-accent">Before you fall</p>
            <h2 id={`${id}-title`} className="display mt-2 text-balance text-[1.5rem] leading-[1.05] sm:mt-3 md:text-[2.125rem]">
              Two quick questions, so you land somewhere that fits.
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="press -mr-2 -mt-1 grid size-10 shrink-0 place-items-center text-[18px] text-ink-3 hover:text-ink"
          >
            <IconClose />
          </button>
        </div>

        <fieldset className="mt-5 px-5 sm:mt-7 md:px-7">
          <legend className="text-[15px] font-semibold tracking-[-0.01em]">How well do you know Bitcoin?</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {LEVELS.map((l) => (
              <label key={l.id} className={card}>
                <input
                  type="radio"
                  name={`${id}-level`}
                  value={l.id}
                  checked={level === l.id}
                  onChange={() => setLevel(l.id)}
                  className="sr-only"
                />
                <span className="flex items-center gap-2.5 text-[15px] font-medium">
                  <span
                    aria-hidden="true"
                    className="grid size-3.5 shrink-0 place-items-center rounded-full border-[0.5px] border-ink-3 group-has-[:checked]/opt:border-ink"
                  >
                    <span className="size-1.5 scale-0 rounded-full bg-accent transition-transform duration-150 group-has-[:checked]/opt:scale-100" />
                  </span>
                  {l.label}
                </span>
                <span className="pl-6 text-[13px] leading-snug text-ink-3 sm:whitespace-nowrap">{l.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-5 px-5 sm:mt-6 md:px-7">
          <legend className="text-[15px] font-semibold tracking-[-0.01em]">What are you curious about?</legend>
          <p className="mt-1 text-[13px] text-ink-3">Choose any. Leave them all for everything.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {INTERESTS.map((i) => (
              <label key={i.id} className={card}>
                <input
                  type="checkbox"
                  value={i.id}
                  checked={interests.includes(i.id)}
                  onChange={() => toggle(i.id)}
                  className="sr-only"
                />
                <span className="flex items-center gap-2.5 text-[15px] font-medium">
                  <span
                    aria-hidden="true"
                    className="grid size-3.5 shrink-0 place-items-center border-[0.5px] border-ink-3 group-has-[:checked]/opt:border-accent group-has-[:checked]/opt:bg-accent"
                  >
                    <svg viewBox="0 0 10 10" className="size-2.5 scale-0 text-on-accent transition-transform duration-150 group-has-[:checked]/opt:scale-100">
                      <path d="M2 5.2 4.2 7.4 8 3" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </span>
                  {i.label}
                </span>
                <span className="hidden pl-6 text-[13px] leading-snug text-ink-3 sm:block">{i.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="sticky bottom-0 mt-6 flex flex-wrap-reverse items-center justify-between gap-3 border-t-[0.5px] border-rule bg-paper px-5 py-4 sm:mt-7 sm:py-5 md:px-7">
          <button
            type="button"
            onClick={() => finish({ level: null, interests: [] })}
            className="press px-1 py-3 text-[15px] text-ink-2 underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-ink"
          >
            Skip, surprise me
          </button>
          <button
            type="submit"
            className="press group flex items-center gap-3 whitespace-nowrap bg-ink px-4 py-2.5 text-[15px] font-medium text-paper bloom"
          >
            Fall in <IconArrowDownRight className="arrow" />
          </button>
        </div>
      </form>
    </dialog>
  );
}
