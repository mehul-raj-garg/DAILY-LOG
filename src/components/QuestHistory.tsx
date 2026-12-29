"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  CloudOff,
  Flame,
  Gift,
  Moon,
  RefreshCw,
  Skull,
  Trash2,
} from "lucide-react";
import { formatDisplayDate, formatDisplayTime } from "@/lib/quest";
import {
  CATEGORY_META,
  QUEST_CATEGORIES,
  QuestCategory,
  QuestLogEntry,
} from "@/lib/types";

interface QuestHistoryProps {
  entries: QuestLogEntry[];
  pendingEntries: QuestLogEntry[];
  onRetryPending: (entry: QuestLogEntry) => void;
  onDiscardPending: (id: string) => void;
  retryingId: string | null;
}

type FilterOption = "ALL" | QuestCategory | "REST";

export default function QuestHistory({
  entries,
  pendingEntries,
  onRetryPending,
  onDiscardPending,
  retryingId,
}: QuestHistoryProps) {
  const [filter, setFilter] = useState<FilterOption>("ALL");

  const filteredEntries = useMemo(() => {
    if (filter === "ALL") return entries;
    if (filter === "REST") return entries.filter((e) => e.hoursWorked === "0h");
    return entries.filter((e) => e.category.includes(filter));
  }, [entries, filter]);

  return (
    <section className="ledger-panel p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-obsidian-700 bg-obsidian-850">
            <BookOpen className="h-4 w-4 text-ember-300" />
          </div>
          <div>
            <h2 className="font-display text-sm font-semibold tracking-[0.1em] text-ash-100">
              QUEST CHRONICLE
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash-400">
              {filteredEntries.length} recorded{" "}
              {filteredEntries.length === 1 ? "entry" : "entries"}
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFilter("ALL")}
          className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
            filter === "ALL"
              ? "border-ember-400/60 bg-ember-500/15 text-ember-200"
              : "border-obsidian-700 bg-obsidian-950/70 text-ash-400 hover:border-ash-500/40 hover:text-ash-200"
          }`}
        >
          All
        </button>
        {QUEST_CATEGORIES.map((cat) => {
          const meta = CATEGORY_META[cat];
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                active
                  ? `${meta.borderClass} ${meta.bgClass} ${meta.textClass}`
                  : "border-obsidian-700 bg-obsidian-950/70 text-ash-400 hover:border-ash-500/40 hover:text-ash-200"
              }`}
            >
              {meta.shortLabel}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setFilter("REST")}
          className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
            filter === "REST"
              ? "border-ash-400/60 bg-obsidian-750 text-ash-100"
              : "border-obsidian-700 bg-obsidian-950/70 text-ash-400 hover:border-ash-500/40 hover:text-ash-200"
          }`}
        >
          Rest Days
        </button>
      </div>

      {/* Offline Pending Sync Queue */}
      {pendingEntries.length > 0 && (
        <div className="mb-4 space-y-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-amber-300">
            <CloudOff className="h-3 w-3" />
            Pending Sync Queue ({pendingEntries.length})
          </div>
          {pendingEntries.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-amber-500/35 bg-amber-500/[0.05] p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-200">
                    PENDING
                  </span>
                  <span className="text-ash-200">{formatDisplayDate(item.date)}</span>
                  <span className="text-ash-400">· {item.hoursWorked}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={retryingId === item.id}
                    onClick={() => onRetryPending(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-ember-400/50 bg-ember-500/15 px-2.5 py-1 font-mono text-[10px] text-ember-200 hover:bg-ember-500/25 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${retryingId === item.id ? "animate-spin" : ""}`}
                    />
                    Retry
                  </button>
                  <button
                    type="button"
                    onClick={() => onDiscardPending(item.id)}
                    className="rounded-lg border border-obsidian-700 p-1 text-ash-500 hover:border-crimson-500/40 hover:text-crimson-400"
                    title="Discard queued entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {item.whatIDid && (
                <p className="mt-2 text-xs text-ash-300">{item.whatIDid}</p>
              )}
              {item.syncError && (
                <p className="mt-1.5 font-mono text-[10px] text-crimson-400">
                  {item.syncError}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Main Scrollable Feed */}
      <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
        {filteredEntries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-obsidian-700 bg-obsidian-950/60 px-6 py-10 text-center">
            <p className="font-display text-sm tracking-[0.1em] text-ash-300">
              No Entries Etched
            </p>
            <p className="mt-1 text-xs text-ash-500">
              Complete a Daily Quest on the left to begin your chronicle.
            </p>
          </div>
        ) : (
          filteredEntries.map((entry) => {
            const isRest = entry.hoursWorked === "0h";
            const timeLabel = formatDisplayTime(entry.timestamp);
            return (
              <article
                key={entry.id}
                className="group rounded-xl border border-obsidian-700/75 bg-obsidian-950/75 p-4 transition-colors hover:border-obsidian-700 hover:bg-obsidian-900/90"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-medium text-ash-100">
                      {formatDisplayDate(entry.date)}
                    </span>
                    {timeLabel && (
                      <span className="font-mono text-[10px] text-ash-500">
                        {timeLabel}
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                        isRest
                          ? "border-ash-600/60 bg-obsidian-800 text-ash-300"
                          : "border-ember-500/35 bg-ember-500/10 text-ember-200"
                      }`}
                    >
                      {isRest && <Moon className="h-2.5 w-2.5" />}
                      {entry.hoursWorked}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span
                      className={
                        isRest ? "text-ash-500" : "font-semibold text-ember-300"
                      }
                    >
                      +{entry.xpEarned} XP
                    </span>
                    <span className="inline-flex items-center gap-1 text-ash-400">
                      <Flame
                        className={`h-3 w-3 ${
                          entry.streakCount > 0 ? "text-ember-400" : "text-ash-600"
                        }`}
                      />
                      {entry.streakCount}d
                    </span>
                  </div>
                </div>

                {entry.category.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {entry.category.map((cat) => {
                      const meta = CATEGORY_META[cat];
                      return (
                        <span
                          key={cat}
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] ${meta.borderClass} ${meta.bgClass} ${meta.textClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                          {meta.shortLabel}
                        </span>
                      );
                    })}
                  </div>
                )}

                {entry.whatIDid && (
                  <p className="mt-2.5 text-sm leading-relaxed text-ash-200">
                    {entry.whatIDid}
                  </p>
                )}

                {(entry.accomplished || entry.blockers) && (
                  <div className="mt-3 space-y-1.5 border-t border-obsidian-700/60 pt-2.5 text-xs">
                    {entry.accomplished && (
                      <p className="flex items-start gap-2 text-emerald-200/90">
                        <Gift className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verdigris-400" />
                        <span>{entry.accomplished}</span>
                      </p>
                    )}
                    {entry.blockers && (
                      <p className="flex items-start gap-2 text-red-200/85">
                        <Skull className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crimson-400" />
                        <span>{entry.blockers}</span>
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
