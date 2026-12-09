"use client";

import Link from "next/link";
import { IconArrowRight, IconCheck, IconClose } from "@/components/icons";

import { useMemo, useRef, useState, useEffect } from "react";
import type { QuizQuestion } from "@/content/types";
import { RichText } from "./RichText";

/* Deterministic shuffle (same order on server and client, different per question). */
function seeded(seedText: string) {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) h = Math.imul(h ^ seedText.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(q: QuizQuestion, seed: string) {
  const rand = seeded(seed);
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

const LETTERS = ["A", "B", "C", "D"];

/**
 * "Check what stuck": three questions, one at a time. Each answer is marked right
 * or wrong immediately, with a short explanation.
 */
export function TopicQuiz({
  slug,
  questions,
  nextTopic,
}: {
  slug: string;
  questions: QuizQuestion[];
  /** The topic "Fall further" leads to once the quiz is done. */
  nextTopic?: { slug: string; title: string };
}) {
  const items = useMemo(() => questions.map((q, i) => ({ ...q, ...shuffled(q, `${slug}:${i}`) })), [questions, slug]);
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null));
  const nextRef = useRef<HTMLButtonElement>(null);
  const headRef = useRef<HTMLParagraphElement>(null);
  const done = step >= items.length;
  const score = picks.filter((p, i) => p !== null && p === items[i].answer).length;

  const current = done ? null : items[step];
  const picked = done ? null : picks[step];
  const answered = picked !== null;

  useEffect(() => {
    if (answered) nextRef.current?.focus();
  }, [answered]);

  function choose(i: number) {
    if (answered) return;
    setPicks((p) => p.map((v, k) => (k === step ? i : v)));
  }
  function next() {
    setStep((s) => s + 1);
    requestAnimationFrame(() => headRef.current?.focus());
  }
  function restart() {
    setPicks(questions.map(() => null));
    setStep(0);
    requestAnimationFrame(() => headRef.current?.focus());
  }

  return (
    <section aria-labelledby="check" className="mt-16 md:-mx-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="check" className="display text-[clamp(1.75rem,3.4vw,2.5rem)]">
          Check what stuck
        </h2>
        <p className="meta text-ink-3">{items.length} questions</p>
      </div>

      <div className="quiz-card mt-6 border-[0.5px] border-rule bg-paper p-5 md:p-8">
        {/* Progress: one segment per question */}
        <ol className="flex gap-1.5" aria-label="Progress">
          {items.map((it, i) => {
            const p = picks[i];
            const state = p === null ? (i === step ? "current" : "todo") : p === it.answer ? "right" : "wrong";
            return (
              <li
                key={i}
                aria-label={`Question ${i + 1}: ${state === "right" ? "correct" : state === "wrong" ? "incorrect" : state === "current" ? "current" : "not answered"}`}
                className={`h-1.5 flex-1 transition-colors duration-300 ${
                  state === "right" ? "bg-accent" : state === "wrong" ? "bg-ink" : state === "current" ? "bg-ink/40" : "bg-rule"
                }`}
              />
            );
          })}
        </ol>

        {current ? (
          <div key={step} className="quiz-step">
            <p ref={headRef} tabIndex={-1} className="meta mt-6 text-ink-3 outline-none">
              Question {step + 1} of {items.length}
            </p>
            <p className="mt-2 text-[1.375rem] font-semibold leading-snug tracking-[-0.02em] md:text-[1.625rem]" id={`q-${step}`}>
              {current.question}
            </p>

            <ul className="mt-6 grid gap-2" role="list" aria-labelledby={`q-${step}`}>
              {current.options.map((opt, i) => {
                const isAnswer = i === current.answer;
                const isPick = i === picked;
                const tone = !answered
                  ? "border-rule hover:border-ink hover:bg-paper-2"
                  : isAnswer
                    ? "border-accent bg-accent-soft"
                    : isPick
                      ? "border-rule"
                      : "border-rule opacity-55";
                return (
                  <li key={opt}>
                    <button
                      type="button"
                      onClick={() => choose(i)}
                      aria-disabled={answered}
                      aria-pressed={isPick}
                      className={`press group flex min-h-12 w-full items-center gap-4 border-[0.5px] px-4 py-3 text-left text-[15px] leading-snug transition-[border-color,background-color,opacity] duration-200 md:text-[16px] ${tone} ${answered ? "cursor-default" : ""}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`grid h-7 w-7 shrink-0 place-items-center border-[0.5px] font-sans tabular-nums text-[12px] transition-colors ${
                          answered && isAnswer
                            ? "border-accent bg-accent text-on-accent"
                            : answered && isPick
                              ? "border-rule bg-ink text-paper"
                              : "border-rule text-ink-3 group-hover:border-ink group-hover:text-ink"
                        }`}
                      >
                        {answered && isAnswer ? <IconCheck /> : answered && isPick ? <IconClose /> : LETTERS[i]}
                      </span>
                      <span className={answered && isPick && !isAnswer ? "line-through decoration-1" : ""}>{opt}</span>
                      {answered && (isAnswer || isPick) && (
                        <span className="meta ml-auto shrink-0 text-ink-3">{isAnswer ? "Answer" : "Your pick"}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div aria-live="polite" className="min-h-0">
              {answered && (
                <div className="quiz-feedback mt-6 border-l-2 border-accent pl-4">
                  <p className="font-semibold">{picked === current.answer ? "Right." : "Not quite."}</p>
                  <p className="mt-1 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">
                    <RichText text={current.explanation} />
                  </p>
                </div>
              )}
            </div>

            {answered && (
              <div className="mt-6">
                <button
                  ref={nextRef}
                  type="button"
                  onClick={next}
                  className="press group bg-ink px-5 py-3 text-[15px] font-medium text-paper bloom"
                >
                  {step + 1 < items.length ? "Next question" : "See how you did"} <IconArrowRight className="arrow" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="quiz-step" aria-live="polite">
            <p ref={headRef} tabIndex={-1} className="meta mt-6 text-ink-3 outline-none">Your result</p>
            <p className="display mt-2 text-[3.5rem] leading-none md:text-[4.5rem]">
              {score}
              <span className="text-ink-3"> of {items.length}</span>
            </p>
            <p className="mt-4 max-w-[48ch] text-[16px] leading-relaxed text-ink-2">
              {score === items.length
                ? "All three. You could explain this one to a friend."
                : score === items.length - 1
                  ? "Nearly there. The one you missed is worth a second look."
                  : "This one rewards another read. Every answer is on this page."}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {nextTopic && (
                <Link
                  href={`/topics/${nextTopic.slug}`}
                  aria-label={`Fall further: ${nextTopic.title}`}
                  className="press group bg-ink px-5 py-3 text-[15px] font-medium text-paper bloom"
                >
                  Fall further <IconArrowRight className="arrow" />
                </Link>
              )}
              <button type="button" onClick={restart} className="press border-[0.5px] border-rule px-5 py-3 text-[15px] bloom">
                Try again
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
