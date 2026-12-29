"use client";

import { useEffect } from "react";
import { ArrowUpRight, Flame, Moon, Sparkles, X } from "lucide-react";
import { getMotivationalLine } from "@/lib/quest";
import { HoursOption, RankInfo } from "@/lib/types";

export interface QuestCompleteInfo {
  hoursWorked: HoursOption;
  xpEarned: number;
  streakCount: number;
  previousLevel: number;
  newLevel: number;
  newRank: RankInfo;
  queuedOffline?: boolean;
  previewMode?: boolean;
  motivationalLine?: string;
}

interface QuestCompleteModalProps {
  info: QuestCompleteInfo | null;
  onClose: () => void;
}

export default function QuestCompleteModal({
  info,
  onClose,
}: QuestCompleteModalProps) {
  useEffect(() => {
    if (!info) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [info, onClose]);

  if (!info) return null;

  const isRest = info.hoursWorked === "0h";
  const leveledUp = info.newLevel > info.previousLevel;
  const line =
    info.motivationalLine ??
    getMotivationalLine(info.hoursWorked, info.streakCount, leveledUp);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-950/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quest Complete"
    >
      <div
        className="relative w-full max-w-md animate-banner-in overflow-hidden rounded-2xl border border-ember-400/35 bg-gradient-to-b from-obsidian-850 via-obsidian-900 to-obsidian-950 px-7 py-8 text-center shadow-ember-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle rising embers (non-rest only) */}
        {!isRest && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 overflow-hidden" aria-hidden="true">
            <span className="animate-ember-rise absolute bottom-2 left-[18%] h-1.5 w-1.5 rounded-full bg-ember-300/70" />
            <span
              className="animate-ember-rise absolute bottom-4 left-[42%] h-1 w-1 rounded-full bg-ember-200/80"
              style={{ animationDelay: "0.4s" }}
            />
            <span
              className="animate-ember-rise absolute bottom-1 left-[68%] h-1.5 w-1.5 rounded-full bg-ember-400/70"
              style={{ animationDelay: "0.8s" }}
            />
            <span
              className="animate-ember-rise absolute bottom-3 left-[82%] h-1 w-1 rounded-full bg-ember-200/75"
              style={{ animationDelay: "1.2s" }}
            />
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 rounded-lg p-1.5 text-ash-400 transition-colors hover:bg-obsidian-800 hover:text-ash-100"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-ember-400/40 bg-ember-500/10">
          {isRest ? (
            <Moon className="h-5 w-5 text-ash-300" />
          ) : (
            <Sparkles className="h-5 w-5 text-ember-300" />
          )}
        </div>

        <h3
          className={`font-display text-2xl font-semibold tracking-[0.2em] ${
            isRest ? "text-ash-200" : "text-ember-200"
          }`}
        >
          {isRest ? "REST RECORDED" : "QUEST COMPLETE"}
        </h3>

        <div className="ledger-divider mx-auto my-4 w-3/4 origin-center animate-rule-expand" />

        <div className="flex items-center justify-center gap-4">
          <div className="min-w-[110px] rounded-xl border border-obsidian-700 bg-obsidian-950/90 px-4 py-3">
            <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-ash-400">
              XP Gained
            </span>
            <span
              className={`mt-1 block font-mono text-2xl font-semibold ${
                isRest ? "text-ash-300" : "text-ember-200"
              }`}
            >
              +{info.xpEarned}
            </span>
          </div>

          <div className="min-w-[110px] rounded-xl border border-obsidian-700 bg-obsidian-950/90 px-4 py-3">
            <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-ash-400">
              Streak
            </span>
            <span className="mt-1 inline-flex items-center justify-center gap-1 font-mono text-2xl font-semibold text-ash-100">
              <Flame
                className={`h-4 w-4 ${
                  info.streakCount > 0 ? "text-ember-300" : "text-ash-500"
                }`}
              />
              {info.streakCount}d
            </span>
          </div>
        </div>

        {leveledUp && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-ember-400/50 bg-ember-500/15 px-3.5 py-1.5 font-mono text-xs text-ember-100">
            <ArrowUpRight className="h-3.5 w-3.5 text-ember-300" />
            LEVEL UP · LVL {info.previousLevel} → {info.newLevel} ({info.newRank.title})
          </div>
        )}

        <p className="mx-auto mt-5 max-w-xs text-sm leading-relaxed text-ash-300">
          {line}
        </p>

        {(info.queuedOffline || info.previewMode) && (
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-amber-300/90">
            {info.previewMode
              ? "Preview mode — not written to Google Sheet"
              : "Saved to offline queue — retry sync when connected"}
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-lg border border-ember-500/40 bg-obsidian-850 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-ember-200 transition-colors hover:border-ember-400/70 hover:bg-obsidian-800"
        >
          Return to Ledger
        </button>
      </div>
    </div>
  );
}
