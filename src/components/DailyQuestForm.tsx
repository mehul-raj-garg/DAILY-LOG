"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Gift,
  Loader2,
  Moon,
  ScrollText,
  Skull,
  Sparkles,
  Swords,
} from "lucide-react";
import {
  getLocalDateString,
  getXpForHours,
  predictStreakForNewLog,
} from "@/lib/quest";
import {
  CATEGORY_META,
  HOURS_OPTIONS,
  HoursOption,
  QUEST_CATEGORIES,
  QuestCategory,
  QuestLogEntry,
  QuestLogSubmitPayload,
} from "@/lib/types";

interface DailyQuestFormProps {
  existingEntries: QuestLogEntry[];
  onSubmit: (payload: QuestLogSubmitPayload) => Promise<{
    ok: boolean;
    queuedOffline?: boolean;
    error?: string;
  }>;
  todayLogged: boolean;
  previewMode: boolean;
}

export default function DailyQuestForm({
  existingEntries,
  onSubmit,
  todayLogged,
  previewMode,
}: DailyQuestFormProps) {
  const [date, setDate] = useState<string>(() => getLocalDateString());
  const [hoursWorked, setHoursWorked] = useState<HoursOption>("2h");
  const [categories, setCategories] = useState<QuestCategory[]>(["AutoForge-ML"]);
  const [whatIDid, setWhatIDid] = useState("");
  const [accomplished, setAccomplished] = useState("");
  const [blockers, setBlockers] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isRestDay = hoursWorked === "0h";
  const xpPreview = getXpForHours(hoursWorked);

  const projectedStreak = useMemo(
    () => predictStreakForNewLog(existingEntries, date, hoursWorked),
    [existingEntries, date, hoursWorked]
  );

  function toggleCategory(cat: QuestCategory) {
    setValidationError(null);
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setValidationError(null);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setValidationError("Choose a valid date (YYYY-MM-DD).");
      return;
    }

    if (!isRestDay && categories.length === 0) {
      setValidationError("Select at least one quest tag for this session.");
      return;
    }

    if (!isRestDay && !whatIDid.trim()) {
      setValidationError("Describe what you worked on before claiming your XP.");
      return;
    }

    setSubmitting(true);
    try {
      const payload: QuestLogSubmitPayload = {
        date,
        hoursWorked,
        category: isRestDay ? [] : categories,
        whatIDid: whatIDid.trim() || (isRestDay ? "Rest / recovery day logged." : ""),
        accomplished: accomplished.trim(),
        blockers: blockers.trim(),
        xpEarned: xpPreview,
        streakCount: projectedStreak,
      };

      const res = await onSubmit(payload);
      if (res.ok || res.queuedOffline) {
        setWhatIDid("");
        setAccomplished("");
        setBlockers("");
        setDate(getLocalDateString());
      } else if (res.error) {
        setValidationError(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="ledger-panel p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-ember-500/35 bg-ember-500/10">
            <ScrollText className="h-4 w-4 text-ember-300" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold tracking-[0.08em] text-ash-100">
              DAILY QUEST
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash-400">
              {todayLogged ? "Bonus Entry Ready" : "Log Today's Effort"}
            </p>
          </div>
        </div>

        <label className="relative inline-flex items-center gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-950/90 px-2.5 py-1.5 font-mono text-[11px] text-ash-300 transition-colors hover:border-ember-500/40">
          <CalendarDays className="h-3.5 w-3.5 text-ember-400" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-[104px] bg-transparent text-[11px] text-ash-200 focus:outline-none [color-scheme:dark]"
            aria-label="Quest date"
          />
        </label>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 1. Time Worked */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-ash-200">
              1. How much time did you work?
            </span>
            <span className="font-mono text-[11px] text-ember-300">
              +{xpPreview} XP · Streak → {projectedStreak}d
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {HOURS_OPTIONS.map((opt) => {
              const selected = hoursWorked === opt.value;
              const isZero = opt.value === "0h";
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setHoursWorked(opt.value);
                    setValidationError(null);
                  }}
                  className={`group relative flex flex-col items-center justify-center rounded-lg border px-2 py-2.5 transition-all active:scale-[0.97] ${
                    selected
                      ? isZero
                        ? "border-ash-400/60 bg-obsidian-750 text-ash-100"
                        : "border-ember-400/80 bg-gradient-to-b from-ember-500/20 to-obsidian-900 text-ember-100 shadow-ember"
                      : "border-obsidian-700 bg-obsidian-950/80 text-ash-300 hover:border-obsidian-700 hover:bg-obsidian-850"
                  }`}
                >
                  <span className="font-mono text-sm font-semibold">{opt.label}</span>
                  <span
                    className={`mt-0.5 font-mono text-[9px] ${
                      selected
                        ? isZero
                          ? "text-ash-300"
                          : "text-ember-300"
                        : "text-ash-500"
                    }`}
                  >
                    {isZero ? "Rest" : `+${opt.xp} XP`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Quest Tags */}
        <div className={isRestDay ? "opacity-45 transition-opacity" : "transition-opacity"}>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-ash-200">
              2. What did you work on?
            </span>
            <span className="font-mono text-[10px] text-ash-500">
              {isRestDay ? "Optional on Rest Day" : "Multi-select"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {QUEST_CATEGORIES.map((cat) => {
              const meta = CATEGORY_META[cat];
              const active = categories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  disabled={isRestDay}
                  onClick={() => toggleCategory(cat)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-all active:scale-[0.98] disabled:cursor-not-allowed ${
                    active && !isRestDay
                      ? `${meta.borderClass} ${meta.bgClass} ${meta.textClass}`
                      : "border-obsidian-700 bg-obsidian-950/80 text-ash-300 hover:border-ash-500/40 hover:bg-obsidian-850"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        active && !isRestDay ? meta.dotClass : "bg-ash-600"
                      }`}
                    />
                    <span className="truncate font-medium">{meta.shortLabel}</span>
                  </span>
                  {active && !isRestDay && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. What exactly did you do? */}
        <div>
          <label
            htmlFor="quest-what-i-did"
            className="mb-1.5 flex items-center justify-between text-xs font-medium text-ash-200"
          >
            <span className="flex items-center gap-1.5">
              <Swords className="h-3.5 w-3.5 text-ember-400" />
              3. What exactly did you do?
            </span>
            <span className="font-mono text-[10px] text-ash-500">
              {isRestDay ? "Optional" : "Required"}
            </span>
          </label>
          <textarea
            id="quest-what-i-did"
            rows={2}
            value={whatIDid}
            onChange={(e) => {
              setWhatIDid(e.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder={
              isRestDay
                ? "Recovering, resting, or why today was skipped (no shame)..."
                : "Implemented pipeline stage, debugged queries, solved 3 DP problems..."
            }
            className="ledger-input resize-none"
          />
        </div>

        {/* 4. Accomplished / Loot Claimed */}
        <div>
          <label
            htmlFor="quest-accomplished"
            className="mb-1.5 flex items-center justify-between text-xs font-medium text-ash-200"
          >
            <span className="flex items-center gap-1.5">
              <Gift className="h-3.5 w-3.5 text-verdigris-400" />
              4. Quest Reward / Loot Claimed
            </span>
            <span className="font-mono text-[10px] text-ash-500">Accomplished</span>
          </label>
          <textarea
            id="quest-accomplished"
            rows={2}
            value={accomplished}
            onChange={(e) => setAccomplished(e.target.value)}
            placeholder="Shipped PR, cut latency by 30%, finished chapter..."
            className="ledger-input resize-none focus:border-verdigris-400/60 focus:ring-verdigris-400/15"
          />
        </div>

        {/* 5. Blockers / Boss Encountered */}
        <div>
          <label
            htmlFor="quest-blockers"
            className="mb-1.5 flex items-center justify-between text-xs font-medium text-ash-200"
          >
            <span className="flex items-center gap-1.5">
              <Skull className="h-3.5 w-3.5 text-crimson-400" />
              5. Boss / Debuff Encountered
            </span>
            <span className="font-mono text-[10px] text-ash-500">Optional</span>
          </label>
          <textarea
            id="quest-blockers"
            rows={2}
            value={blockers}
            onChange={(e) => setBlockers(e.target.value)}
            placeholder="Flaky test, confusing spec, fatigue, context switch..."
            className="ledger-input resize-none focus:border-crimson-400/60 focus:ring-crimson-400/15"
          />
        </div>

        {validationError && (
          <div className="flex items-start gap-2 rounded-lg border border-crimson-500/40 bg-crimson-900/50 px-3 py-2 text-xs text-red-200">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crimson-400" />
            <span>{validationError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={`group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg border px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${
            isRestDay
              ? "border-ash-500/40 bg-obsidian-800 text-ash-200 hover:border-ash-400/60 hover:bg-obsidian-750"
              : "border-ember-400/70 bg-gradient-to-r from-ember-600/80 via-ember-500/90 to-ember-400/90 text-obsidian-950 shadow-ember hover:brightness-110"
          }`}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Inscribing Ledger...
            </>
          ) : isRestDay ? (
            <>
              <Moon className="h-4 w-4" />
              Log Rest Day · 0 XP
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Complete Quest · +{xpPreview} XP
              {previewMode ? " (Preview)" : ""}
            </>
          )}
        </button>
      </form>
    </section>
  );
}
