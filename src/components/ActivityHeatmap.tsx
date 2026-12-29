"use client";

import { useMemo, useState } from "react";
import { Calendar } from "lucide-react";
import { buildHeatmapDays } from "@/lib/quest";
import { HeatmapDay, QuestLogEntry } from "@/lib/types";

interface ActivityHeatmapProps {
  entries: QuestLogEntry[];
}

const RANGE_OPTIONS = [30, 60, 90] as const;

export default function ActivityHeatmap({ entries }: ActivityHeatmapProps) {
  const [range, setRange] = useState<(typeof RANGE_OPTIONS)[number]>(90);
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);

  const days = useMemo(() => buildHeatmapDays(entries, range), [entries, range]);

  const activeCount = useMemo(
    () => days.filter((d) => d.hours >= 1).length,
    [days]
  );

  const totalRangeXp = useMemo(
    () => days.reduce((sum, d) => sum + d.xp, 0),
    [days]
  );

  function cellClasses(day: HeatmapDay): string {
    if (day.isRestDay) {
      return "border-ash-500/40 bg-obsidian-750";
    }
    switch (day.intensity) {
      case 3:
        return "border-ember-200/70 bg-ember-300 shadow-[0_0_8px_rgba(230,190,88,0.4)]";
      case 2:
        return "border-ember-400/70 bg-ember-500/85";
      case 1:
        return "border-ember-600/70 bg-ember-700/75";
      default:
        return "border-obsidian-700/70 bg-obsidian-950/90";
    }
  }

  return (
    <section className="ledger-panel p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-obsidian-700 bg-obsidian-850">
            <Calendar className="h-4 w-4 text-ember-300" />
          </div>
          <div>
            <h2 className="font-display text-sm font-semibold tracking-[0.1em] text-ash-100">
              EMBER CALENDAR
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash-400">
              {activeCount} active days · {totalRangeXp.toLocaleString()} XP
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-lg border border-obsidian-700 bg-obsidian-950 p-0.5 font-mono text-[10px]">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setRange(opt)}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                range === opt
                  ? "bg-ember-500/20 text-ember-200"
                  : "text-ash-400 hover:text-ash-200"
              }`}
            >
              {opt}D
            </button>
          ))}
        </div>
      </div>

      {/* Responsive tile grid */}
      <div
        className="grid gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${range === 30 ? 10 : range === 60 ? 15 : 18}, minmax(0, 1fr))`,
        }}
        onMouseLeave={() => setHovered(null)}
      >
        {days.map((day) => (
          <button
            key={day.date}
            type="button"
            onMouseEnter={() => setHovered(day)}
            onFocus={() => setHovered(day)}
            className={`aspect-square w-full rounded-[4px] border transition-transform hover:scale-110 focus:scale-110 focus:outline-none focus:ring-1 focus:ring-ember-300 ${cellClasses(day)}`}
            aria-label={`${day.label}: ${day.hours}h, ${day.xp} XP`}
          />
        ))}
      </div>

      {/* Footer / Inspector Bar */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-obsidian-700/60 pt-3 font-mono text-[10px]">
        <div className="min-h-[18px] text-ash-300">
          {hovered ? (
            <span>
              <span className="text-ember-200">{hovered.label}</span>
              {" · "}
              {hovered.isRestDay
                ? "Rest Day (0h)"
                : hovered.hours === 0
                  ? "No log"
                  : `${hovered.hours >= 3 ? "3h+" : `${hovered.hours}h`} · +${hovered.xp} XP`}
              {hovered.categories.length > 0 && (
                <span className="text-ash-400">
                  {" "}
                  [{hovered.categories.join(", ")}]
                </span>
              )}
            </span>
          ) : (
            <span className="text-ash-500">
              Hover a tile to inspect date, hours, and quests
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-ash-500">
          <span>0h</span>
          <span className="h-2.5 w-2.5 rounded-[2px] border border-obsidian-700 bg-obsidian-950" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-ember-600/70 bg-ember-700/75" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-ember-400/70 bg-ember-500/85" />
          <span className="h-2.5 w-2.5 rounded-[2px] border border-ember-200/70 bg-ember-300" />
          <span>3h+</span>
        </div>
      </div>
    </section>
  );
}
