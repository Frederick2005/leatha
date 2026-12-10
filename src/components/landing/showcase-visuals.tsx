import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BadgeCheck, CalendarCheck, Flame, RotateCcw, Zap } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const frame =
  "rounded-2xl border border-[#e5e4df] bg-white p-5 shadow-[0_1px_0_#e5e4df,0_24px_48px_-30px_rgba(18,18,18,0.25)] sm:p-7";

/* ---------------------------------------------------------------- */
/* 1. Verified teacher + time-slot picker (abstract, no profiles)   */
/* ---------------------------------------------------------------- */
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const SLOTS = ["09:00", "11:30", "14:00", "16:30", "18:00", "19:30"];

export function TrustVisual() {
  const [day, setDay] = useState("Wed");
  const [slot, setSlot] = useState<string | null>("14:00");
  return (
    <div className={frame}>
      <div className="flex items-start gap-3">
        <div
          className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#e8f3ec] text-[#15803d]"
          aria-hidden
        >
          <BadgeCheck className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-[#121212]">Credentials checked</p>
          <p className="text-sm text-[#525252]">
            Certificates and teaching history reviewed by Leatha before the tick appears.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Example subjects">
        {["Mathematics", "Physics", "Exam preparation", "English"].map((t) => (
          <span
            key={t}
            className="rounded-full border border-[#e5e4df] bg-[#faf9f6] px-3 py-1 text-sm text-[#525252]"
          >
            {t}
          </span>
        ))}
      </div>

      <div className="mt-6 border-t border-[#e5e4df] pt-5">
        <p className="text-sm font-semibold text-[#121212]">Pick a time that suits you</p>
        <div className="mt-3 grid grid-cols-5 gap-1.5" role="group" aria-label="Day">
          {DAYS.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={day === d}
              onClick={() => setDay(d)}
              className={cn(
                "rounded-lg border py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]",
                day === d
                  ? "border-[#121212] bg-[#121212] text-white"
                  : "border-[#e5e4df] bg-white text-[#525252] hover:border-[#121212]",
              )}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5" role="group" aria-label="Time">
          {SLOTS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={slot === s}
              onClick={() => setSlot(s)}
              className={cn(
                "rounded-lg border py-2 text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]",
                slot === s
                  ? "border-[#15803d] bg-[#e8f3ec] text-[#14532d]"
                  : "border-[#e5e4df] bg-white text-[#525252] hover:border-[#15803d]",
              )}
            >
              {s}
            </button>
          ))}
        </div>
        <p
          className="mt-4 flex items-center gap-2 rounded-lg bg-[#faf9f6] px-3 py-2.5 text-sm text-[#525252]"
          aria-live="polite"
        >
          <CalendarCheck className="h-4 w-4 shrink-0 text-[#15803d]" aria-hidden />
          {slot ? (
            <span>
              <span className="font-medium text-[#121212]">
                {day} at {slot}
              </span>
              , 60 minutes. The teacher confirms before you pay.
            </span>
          ) : (
            "Choose a time to see your booking summary."
          )}
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* 2. Flip study card: question <-> marking guide                    */
/* ---------------------------------------------------------------- */
export function FlipStudyCard() {
  const reduce = useReducedMotion();
  const [side, setSide] = useState<"question" | "guide">("question");
  const flip = () => setSide((s) => (s === "question" ? "guide" : "question"));

  return (
    <div className={frame}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#121212]">Sample study card</p>
        <span className="rounded-full border border-[#e5e4df] bg-[#faf9f6] px-3 py-1 text-xs font-medium text-[#525252]">
          Physics, forces
        </span>
      </div>

      <div className="mt-4 [perspective:1100px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.button
            key={side}
            type="button"
            onClick={flip}
            aria-label={
              side === "question"
                ? "Question side. Press to show the marking guide."
                : "Marking guide side. Press to show the question."
            }
            initial={reduce ? false : { rotateY: -80, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { rotateY: 80, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={cn(
              "block min-h-[15rem] w-full rounded-xl border p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]",
              side === "question"
                ? "border-[#e5e4df] bg-[#faf9f6]"
                : "border-[#15803d]/40 bg-[#e8f3ec]",
            )}
          >
            {side === "question" ? (
              <>
                <p className="text-sm font-medium text-[#525252]">Question, 3 marks</p>
                <p className="font-editorial mt-3 text-[1.3rem] leading-snug text-[#121212]">
                  A 2 kg trolley accelerates at 3 m/s² along a smooth track. Calculate the resultant
                  force acting on it.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-[#14532d]">Marking guide</p>
                <ul className="mt-3 space-y-2.5 text-[1.02rem] text-[#121212]">
                  <li className="flex justify-between gap-4 border-b border-[#15803d]/20 pb-2">
                    <span>Uses F = ma</span>
                    <span className="font-semibold tabular-nums">1 mark</span>
                  </li>
                  <li className="flex justify-between gap-4 border-b border-[#15803d]/20 pb-2">
                    <span>Substitutes 2 × 3</span>
                    <span className="font-semibold tabular-nums">1 mark</span>
                  </li>
                  <li className="flex justify-between gap-4">
                    <span>Answer 6 N, with the unit</span>
                    <span className="font-semibold tabular-nums">1 mark</span>
                  </li>
                </ul>
              </>
            )}
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#15803d]">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              {side === "question" ? "Show marking guide" : "Back to question"}
            </span>
          </motion.button>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* 3. School XP tier meter                                           */
/* ---------------------------------------------------------------- */
const TIERS = [
  { name: "Starter", at: 0 },
  { name: "Rising", at: 100 },
  { name: "Contender", at: 250 },
  { name: "Champion", at: 500 },
];

export function SchoolXpTier() {
  const reduce = useReducedMotion();
  const [xp, setXp] = useState(70);
  const idx = TIERS.reduce((acc, t, i) => (xp >= t.at ? i : acc), 0);
  const tier = TIERS[idx];
  const next = TIERS[idx + 1];
  const pct = next ? ((xp - tier.at) / (next.at - tier.at)) * 100 : 100;

  return (
    <div className={frame}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#121212]">Your school this week</p>
        <span className="rounded-full border border-[#e5e4df] bg-[#faf9f6] px-3 py-1 text-xs font-medium text-[#525252]">
          Illustrative numbers
        </span>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#525252]">Current tier</p>
          <p className="font-editorial text-[2.2rem] font-medium leading-none text-[#121212]">
            {tier.name}
          </p>
        </div>
        <p className="flex items-center gap-1.5 text-right text-[#92400e]">
          <Zap className="h-5 w-5" aria-hidden />
          <span className="text-2xl font-semibold tabular-nums" data-testid="school-xp">
            {xp}
          </span>
          <span className="text-sm font-medium">XP</span>
        </p>
      </div>

      <div
        className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#f1f0ea]"
        role="progressbar"
        aria-label={next ? `Progress to ${next.name}` : "Top tier reached"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <motion.div
          className="h-full rounded-full bg-[#d97706]"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 20 }}
        />
      </div>
      <p className="mt-2 text-sm text-[#525252]" aria-live="polite">
        {next
          ? `${next.at - xp} XP to reach ${next.name}.`
          : "Top tier reached. Keep practising to hold your place."}
      </p>

      <ol className="mt-5 grid grid-cols-4 gap-1.5 text-center text-xs" aria-label="Tiers">
        {TIERS.map((t, i) => (
          <li
            key={t.name}
            aria-current={i === idx ? "step" : undefined}
            className={cn(
              "rounded-lg border px-1 py-2 font-medium",
              i === idx
                ? "border-[#d97706] bg-[#fdf1de] text-[#92400e]"
                : i < idx
                  ? "border-[#e5e4df] bg-[#faf9f6] text-[#121212]"
                  : "border-[#e5e4df] bg-white text-[#737373]",
            )}
          >
            {t.name}
          </li>
        ))}
      </ol>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setXp((v) => Math.min(v + 50, 600))}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#121212] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2a2a2a] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]"
        >
          <Flame className="h-4 w-4 text-[#fbbf24]" aria-hidden /> Test +50 XP
        </button>
        <button
          type="button"
          onClick={() => setXp(70)}
          className="inline-flex h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-[#525252] hover:text-[#121212] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Reset
        </button>
      </div>
    </div>
  );
}
