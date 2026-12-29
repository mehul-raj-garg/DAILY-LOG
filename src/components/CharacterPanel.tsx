"use client";

import { Flame, Shield, Sparkles, Trophy } from "lucide-react";
import { LevelProgress, StreakStats } from "@/lib/types";

interface CharacterPanelProps {
  levelProgress: LevelProgress;
  streakStats: StreakStats;
  totalHours: number;
  activeDaysCount: number;
}

export default function CharacterPanel({
  levelProgress,
  streakStats,
  totalHours,
  activeDaysCount,
}: CharacterPanelProps) {
  const { level, totalXp, currentLevelXp, xpForNextLevel, progressPercent, rank, nextRank } =
    levelProgress;
  const flameLit = streakStats.currentStreak > 0;

  return (
    <section className="ledger-panel overflow-hidden p-5">
      {/* Subtle amber crown glow */}
      <div
        className="pointer-events-none absolute -top-20 left-1/2 h-40 w-72 -translate-x-1/2 rounded-full bg-ember-400/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {/* Level Crest */}
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-ember-400/45 bg-gradient-to-b from-obsidian-800 to-obsidian-950 shadow-ember">
            <div className="absolute inset-1 rounded-lg border border-ember-400/20" />
            <div className="text-center leading-none">
              <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-ember-300/80">
                LVL
              </span>
              <span className="font-mono text-xl font-semibold text-ember-200">
                {level}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2
                className={`font-display text-xl font-semibold tracking-[0.08em] ${rank.accentClass}`}
              >
                {rank.title}
              </h2>
              <Shield className="h-3.5 w-3.5 text-ash-400" strokeWidth={1.6} />
            </div>
            <p className="text-xs text-ash-400">{rank.epithet}</p>
            {nextRank && (
              <p className="mt-1 font-mono text-[10px] text-ash-500">
                Next rank: <span className="text-ash-300">{nextRank.title}</span> at LVL{" "}
                {nextRank.minLevel}
              </p>
            )}
          </div>
        </div>

        {/* Quest Flame / Streak */}
        <div
          className={`flex flex-col items-end rounded-xl border px-3 py-2 text-right transition-colors ${
            flameLit
              ? streakStats.streakAtRisk
                ? "border-amber-500/40 bg-amber-500/10"
                : "border-ember-400/45 bg-ember-500/10 shadow-ember"
              : "border-obsidian-700 bg-obsidian-950/80"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <Flame
              className={`h-4 w-4 ${
                flameLit
                  ? "animate-flame-breathe text-ember-300 drop-shadow-[0_0_8px_rgba(230,190,88,0.6)]"
                  : "text-ash-500"
              }`}
              fill={flameLit ? "rgba(212,163,59,0.28)" : "none"}
            />
            <span
              className={`font-mono text-xl font-semibold leading-none ${
                flameLit ? "text-ember-200" : "text-ash-400"
              }`}
            >
              {streakStats.currentStreak}
            </span>
          </div>
          <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-ash-400">
            {streakStats.streakAtRisk
              ? "Ember Fading"
              : flameLit
                ? "Day Streak"
                : "Flame Cold"}
          </span>
        </div>
      </div>

      {/* XP Bar */}
      <div className="relative mt-5">
        <div className="mb-1.5 flex items-baseline justify-between gap-2 font-mono text-[11px]">
          <span className="flex items-center gap-1.5 text-ember-200">
            <Sparkles className="h-3.5 w-3.5 text-ember-400" />
            {currentLevelXp} / {xpForNextLevel} XP
          </span>
          <span className="text-ash-400">{progressPercent}% to LVL {level + 1}</span>
        </div>

        <div className="relative h-2.5 overflow-hidden rounded-full border border-obsidian-700/90 bg-obsidian-950">
          <div
            className="h-full rounded-full bg-gradient-to-r from-ember-600 via-ember-400 to-ember-200 transition-all duration-700 ease-out"
            style={{ width: `${Math.max(progressPercent > 0 ? 3 : 0, progressPercent)}%` }}
          />
          {/* Subtle notch ticks */}
          <div
            className="pointer-events-none absolute inset-0 flex justify-evenly"
            aria-hidden="true"
          >
            <span className="h-full w-px bg-obsidian-950/60" />
            <span className="h-full w-px bg-obsidian-950/60" />
            <span className="h-full w-px bg-obsidian-950/60" />
          </div>
        </div>
      </div>

      {/* Compact Telemetry Strip */}
      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-obsidian-700/70 pt-3.5">
        <div className="rounded-lg border border-obsidian-700/60 bg-obsidian-950/70 px-2.5 py-2">
          <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-ash-400">
            Total XP
          </span>
          <span className="mt-0.5 block font-mono text-sm font-semibold text-ash-100">
            {totalXp.toLocaleString()}
          </span>
        </div>

        <div className="rounded-lg border border-obsidian-700/60 bg-obsidian-950/70 px-2.5 py-2">
          <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ash-400">
            <Trophy className="h-2.5 w-2.5 text-ember-400" />
            Best Streak
          </span>
          <span className="mt-0.5 block font-mono text-sm font-semibold text-ember-200">
            {streakStats.bestStreak}d
          </span>
        </div>

        <div className="rounded-lg border border-obsidian-700/60 bg-obsidian-950/70 px-2.5 py-2">
          <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-ash-400">
            Logged
          </span>
          <span className="mt-0.5 block font-mono text-sm font-semibold text-ash-100">
            {Math.round(totalHours * 10) / 10}h
            <span className="ml-1 text-[10px] font-normal text-ash-500">
              ({activeDaysCount}d)
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
