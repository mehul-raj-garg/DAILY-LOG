"use client";

import { AlertCircle, Compass } from "lucide-react";
import { CATEGORY_META, CategoryMasteryStat } from "@/lib/types";

interface CategoryMasteryProps {
  stats: CategoryMasteryStat[];
}

export default function CategoryMastery({ stats }: CategoryMasteryProps) {
  return (
    <section className="ledger-panel p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-obsidian-700 bg-obsidian-850">
            <Compass className="h-4 w-4 text-ember-300" />
          </div>
          <div>
            <h2 className="font-display text-sm font-semibold tracking-[0.1em] text-ash-100">
              QUEST MASTERY
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash-400">
              Category XP & Balance
            </p>
          </div>
        </div>
        <span className="font-mono text-[10px] text-ash-500">250 XP / Rank</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {stats.map((item) => {
          const meta = CATEGORY_META[item.category];
          const lastText =
            item.daysSinceLast === null
              ? "Untouched"
              : item.daysSinceLast === 0
                ? "Today"
                : item.daysSinceLast === 1
                  ? "Yesterday"
                  : `${item.daysSinceLast}d ago`;

          return (
            <div
              key={item.category}
              className={`rounded-xl border p-3.5 transition-colors ${
                item.isNeglected
                  ? "border-amber-500/35 bg-amber-500/[0.04]"
                  : "border-obsidian-700/75 bg-obsidian-950/70"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`} />
                    <span className="truncate text-xs font-semibold text-ash-100">
                      {meta.shortLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-ash-400">
                    Rank {item.masteryLevel} · {item.hours}h · {lastText}
                  </p>
                </div>

                {item.isNeglected ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-amber-300">
                    <AlertCircle className="h-2.5 w-2.5" />
                    Neglected
                  </span>
                ) : (
                  <span className="shrink-0 font-mono text-[11px] font-medium text-ash-300">
                    {item.xp} XP
                  </span>
                )}
              </div>

              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-obsidian-800">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${meta.barClass}`}
                  style={{
                    width: `${item.xp > 0 ? Math.max(4, item.masteryPercent) : 0}%`,
                  }}
                />
              </div>

              <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-ash-500">
                <span>
                  {item.xp % 250} / 250 XP
                </span>
                <span>{item.sharePercent}% share</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
