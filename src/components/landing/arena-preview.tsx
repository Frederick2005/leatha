import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** A tiny, self-contained challenge so visitors can try the Arena with no account or data. */
const QUESTION = {
  subject: "Mathematics",
  prompt:
    "A bag holds 3 red and 5 blue marbles. You pick one at random. What is the probability it is red?",
  options: [
    { id: "a", text: "3/5" },
    { id: "b", text: "3/8" },
    { id: "c", text: "5/8" },
    { id: "d", text: "1/3" },
  ],
  correct: "b",
  why: "There are 3 red marbles out of 3 + 5 = 8 in total, so the probability is 3/8.",
  xp: 25,
};

export function ArenaPreview() {
  const reduce = useReducedMotion();
  const [picked, setPicked] = useState<string | null>(null);
  const answered = picked !== null;
  const right = picked === QUESTION.correct;

  return (
    <section
      aria-labelledby="arena-preview-title"
      className="rounded-2xl border border-[#e5e4df] bg-white p-5 shadow-[0_1px_0_#e5e4df,0_24px_48px_-28px_rgba(18,18,18,0.28)] sm:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="arena-preview-title" className="text-sm font-semibold text-[#121212]">
            Daily Arena preview
          </h2>
          <p className="text-sm text-[#525252]">Try today's question. No account needed.</p>
        </div>
        <span className="rounded-full border border-[#e5e4df] bg-[#faf9f6] px-3 py-1 text-xs font-medium text-[#525252]">
          {QUESTION.subject}
        </span>
      </div>

      <p className="font-editorial mt-6 text-[1.35rem] leading-snug text-[#121212] sm:text-[1.5rem]">
        {QUESTION.prompt}
      </p>

      <div role="radiogroup" aria-label="Answer choices" className="mt-5 grid gap-2.5">
        {QUESTION.options.map((o) => {
          const isPicked = picked === o.id;
          const isCorrect = o.id === QUESTION.correct;
          const state = !answered ? "idle" : isCorrect ? "correct" : isPicked ? "wrong" : "dim";
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={isPicked}
              disabled={answered}
              onClick={() => setPicked(o.id)}
              className={cn(
                "flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[1.05rem] font-medium transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]",
                state === "idle" &&
                  "border-[#e5e4df] bg-white text-[#121212] hover:border-[#15803d] hover:bg-[#e8f3ec]",
                state === "correct" && "border-[#15803d] bg-[#e8f3ec] text-[#14532d]",
                state === "wrong" && "border-[#b91c1c] bg-[#fdecec] text-[#7f1d1d]",
                state === "dim" && "border-[#e5e4df] bg-[#faf9f6] text-[#737373]",
              )}
            >
              <span>{o.text}</span>
              {state === "correct" && <Check className="h-5 w-5" aria-label="Correct answer" />}
              {state === "wrong" && <X className="h-5 w-5" aria-label="Your answer, incorrect" />}
            </button>
          );
        })}
      </div>

      <div className="mt-5 min-h-[7.5rem]" aria-live="polite">
        <AnimatePresence mode="wait">
          {answered && (
            <motion.div
              key={right ? "right" : "wrong"}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="rounded-xl border border-[#e5e4df] bg-[#faf9f6] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-[#121212]">{right ? "Correct." : "Not quite."}</p>
                {right ? (
                  <motion.span
                    initial={reduce ? false : { scale: 0.6, opacity: 0, y: 8 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                    className="rounded-full bg-[#fdf1de] px-3 py-1 text-sm font-semibold text-[#92400e]"
                    data-testid="xp-award"
                  >
                    +{QUESTION.xp} School XP
                  </motion.span>
                ) : null}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#525252]">{QUESTION.why}</p>
              <button
                type="button"
                onClick={() => setPicked(null)}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#15803d] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Try again
              </button>
            </motion.div>
          )}
          {!answered && (
            <motion.p key="hint" initial={false} className="text-sm text-[#525252]">
              Pick an answer to see the explanation. Real Arena questions earn XP for you and your
              school.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
