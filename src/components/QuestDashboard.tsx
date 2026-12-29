"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ExternalLink, Eye, RefreshCw } from "lucide-react";
import ActivityHeatmap from "./ActivityHeatmap";
import CategoryMastery from "./CategoryMastery";
import CharacterPanel from "./CharacterPanel";
import DailyQuestForm from "./DailyQuestForm";
import HeaderHud, { SyncStatus } from "./HeaderHud";
import QuestCompleteModal, { QuestCompleteInfo } from "./QuestCompleteModal";
import QuestHistory from "./QuestHistory";
import {
  computeCategoryMastery,
  computeLevelProgress,
  computeStreakStats,
  getLocalDateString,
  getNumericHours,
  mapSheetRowToEntry,
  sortEntriesNewestFirst,
} from "@/lib/quest";
import { createSampleLogs } from "@/lib/sampleData";
import {
  enqueuePendingEntry,
  loadPendingQueue,
  removePendingEntry,
} from "@/lib/storage";
import { LogsApiResponse, QuestLogEntry, QuestLogSubmitPayload } from "@/lib/types";

type MobileTab = "quest" | "chronicle" | "mastery";

export default function QuestDashboard() {
  const [sheetEntries, setSheetEntries] = useState<QuestLogEntry[]>([]);
  const [pendingEntries, setPendingEntries] = useState<QuestLogEntry[]>([]);
  const [previewEntries, setPreviewEntries] = useState<QuestLogEntry[]>([]);
  const [previewMode, setPreviewMode] = useState(false);

  const [syncStatus, setSyncStatus] = useState<SyncStatus>("loading");
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [completeInfo, setCompleteInfo] = useState<QuestCompleteInfo | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>("quest");

  const fetchLogs = useCallback(async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    else setSyncStatus("loading");

    try {
      const res = await fetch("/api/logs", { cache: "no-store" });
      const data = (await res.json()) as LogsApiResponse;

      if (!res.ok || !data.ok) {
        if (data.code === "NOT_CONFIGURED") {
          setSyncStatus("not_configured");
          setSyncMessage(
            data.error ??
              "Add APPS_SCRIPT_URL and APPS_SCRIPT_SECRET to .env.local to sync with Google Sheets."
          );
        } else {
          setSyncStatus("error");
          setSyncMessage(data.error ?? "Could not fetch logs from Google Sheet.");
        }
        return;
      }

      const mapped = (data.logs ?? []).map((row, idx) =>
        mapSheetRowToEntry(row, idx)
      );
      setSheetEntries(sortEntriesNewestFirst(mapped));
      setSyncStatus("synced");
      setSyncMessage(null);
      setLastSyncedAt(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      );
    } catch {
      setSyncStatus("error");
      setSyncMessage("Network error while reaching /api/logs.");
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setPendingEntries(loadPendingQueue());
    void fetchLogs(false);
  }, [fetchLogs]);

  const activeEntries = useMemo(() => {
    if (previewMode) return sortEntriesNewestFirst(previewEntries);
    return sortEntriesNewestFirst([...pendingEntries, ...sheetEntries]);
  }, [previewMode, previewEntries, pendingEntries, sheetEntries]);

  const today = getLocalDateString();
  const totalXp = useMemo(
    () => activeEntries.reduce((sum, e) => sum + e.xpEarned, 0),
    [activeEntries]
  );
  const totalHours = useMemo(
    () => activeEntries.reduce((sum, e) => sum + getNumericHours(e.hoursWorked), 0),
    [activeEntries]
  );
  const activeDaysCount = useMemo(() => {
    const set = new Set<string>();
    for (const e of activeEntries) {
      if (getNumericHours(e.hoursWorked) >= 1) set.add(e.date);
    }
    return set.size;
  }, [activeEntries]);

  const levelProgress = useMemo(() => computeLevelProgress(totalXp), [totalXp]);
  const streakStats = useMemo(
    () => computeStreakStats(activeEntries, today),
    [activeEntries, today]
  );
  const categoryMastery = useMemo(
    () => computeCategoryMastery(activeEntries, today),
    [activeEntries, today]
  );

  function handleTogglePreview() {
    if (!previewMode) {
      setPreviewEntries(createSampleLogs());
      setPreviewMode(true);
    } else {
      setPreviewMode(false);
      setPreviewEntries([]);
    }
  }

  async function handleSubmitQuest(payload: QuestLogSubmitPayload) {
    const prevLevel = levelProgress.level;

    // In Preview mode, simulate locally without calling the sheet endpoint.
    if (previewMode) {
      const localEntry: QuestLogEntry = {
        id: `preview-${Date.now()}`,
        ...payload,
        timestamp: new Date().toISOString(),
      };
      const nextEntries = sortEntriesNewestFirst([localEntry, ...previewEntries]);
      setPreviewEntries(nextEntries);

      const newTotalXp = nextEntries.reduce((sum, e) => sum + e.xpEarned, 0);
      const nextLevelProgress = computeLevelProgress(newTotalXp);
      const nextStreak = computeStreakStats(nextEntries, today).currentStreak;

      setCompleteInfo({
        hoursWorked: payload.hoursWorked,
        xpEarned: payload.xpEarned,
        streakCount: nextStreak,
        previousLevel: prevLevel,
        newLevel: nextLevelProgress.level,
        newRank: nextLevelProgress.rank,
        previewMode: true,
      });

      return { ok: true };
    }

    try {
      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        const errorMsg =
          typeof data.error === "string"
            ? data.error
            : "Sheet write failed. Queued locally.";
        const queued: QuestLogEntry = {
          id: `pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          ...payload,
          timestamp: new Date().toISOString(),
          pendingSync: true,
          syncError: errorMsg,
        };
        const updatedQueue = enqueuePendingEntry(queued);
        setPendingEntries(updatedQueue);

        const nextEntries = sortEntriesNewestFirst([...updatedQueue, ...sheetEntries]);
        const nextLevelProgress = computeLevelProgress(
          nextEntries.reduce((sum, e) => sum + e.xpEarned, 0)
        );
        setCompleteInfo({
          hoursWorked: payload.hoursWorked,
          xpEarned: payload.xpEarned,
          streakCount: payload.streakCount,
          previousLevel: prevLevel,
          newLevel: nextLevelProgress.level,
          newRank: nextLevelProgress.rank,
          queuedOffline: true,
        });
        return { ok: false, queuedOffline: true, error: errorMsg };
      }

      // Refresh from Google Sheet so the sheet remains the single source of truth.
      const optimisticEntry: QuestLogEntry = {
        id: `optimistic-${Date.now()}`,
        ...payload,
        timestamp:
          (data.result && typeof data.result.timestamp === "string" && data.result.timestamp) ||
          new Date().toISOString(),
      };
      const merged = sortEntriesNewestFirst([optimisticEntry, ...sheetEntries]);
      setSheetEntries(merged);
      const nextLevelProgress = computeLevelProgress(
        merged.reduce((sum, e) => sum + e.xpEarned, 0)
      );

      setCompleteInfo({
        hoursWorked: payload.hoursWorked,
        xpEarned: payload.xpEarned,
        streakCount: payload.streakCount,
        previousLevel: prevLevel,
        newLevel: nextLevelProgress.level,
        newRank: nextLevelProgress.rank,
      });

      void fetchLogs(true);
      return { ok: true };
    } catch {
      const errorMsg = "Network unreachable. Entry saved to offline queue.";
      const queued: QuestLogEntry = {
        id: `pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ...payload,
        timestamp: new Date().toISOString(),
        pendingSync: true,
        syncError: errorMsg,
      };
      const updatedQueue = enqueuePendingEntry(queued);
      setPendingEntries(updatedQueue);
      setCompleteInfo({
        hoursWorked: payload.hoursWorked,
        xpEarned: payload.xpEarned,
        streakCount: payload.streakCount,
        previousLevel: prevLevel,
        newLevel: levelProgress.level,
        newRank: levelProgress.rank,
        queuedOffline: true,
      });
      return { ok: false, queuedOffline: true, error: errorMsg };
    }
  }

  async function handleRetryPending(entry: QuestLogEntry) {
    setRetryingId(entry.id);
    try {
      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: entry.date,
          hoursWorked: entry.hoursWorked,
          category: entry.category,
          whatIDid: entry.whatIDid,
          accomplished: entry.accomplished,
          blockers: entry.blockers,
          xpEarned: entry.xpEarned,
          streakCount: entry.streakCount,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        const nextQueue = removePendingEntry(entry.id);
        setPendingEntries(nextQueue);
        await fetchLogs(true);
      } else {
        const nextQueue = pendingEntries.map((item) =>
          item.id === entry.id
            ? {
                ...item,
                syncError:
                  typeof data.error === "string" ? data.error : "Retry failed.",
              }
            : item
        );
        setPendingEntries(nextQueue);
      }
    } finally {
      setRetryingId(null);
    }
  }

  function handleDiscardPending(id: string) {
    setPendingEntries(removePendingEntry(id));
  }

  return (
    <div className="relative min-h-screen">
      <div className="vignette-overlay" aria-hidden="true" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <HeaderHud
          syncStatus={syncStatus}
          pendingCount={pendingEntries.length}
          lastSyncedAt={lastSyncedAt}
          previewMode={previewMode}
          onRefresh={() => void fetchLogs(true)}
          onTogglePreview={handleTogglePreview}
          isRefreshing={isRefreshing}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-5 sm:px-6">
          {/* Setup / Sync Status Banner */}
          {!previewMode && (syncStatus === "not_configured" || syncStatus === "error") && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ember-500/35 bg-ember-500/[0.06] px-4 py-3 text-xs text-ash-200">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ember-300" />
                <div>
                  <p className="font-medium text-ember-100">
                    {syncStatus === "not_configured"
                      ? "Google Sheet sync not configured yet"
                      : "Unable to sync with Google Sheet"}
                  </p>
                  <p className="mt-0.5 text-ash-300">{syncMessage}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePreview}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3 py-1.5 font-mono text-[11px] text-cyan-200 transition-colors hover:bg-cyan-500/20"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Load Sample Preview
                </button>
                <button
                  type="button"
                  onClick={() => void fetchLogs(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-850 px-3 py-1.5 font-mono text-[11px] text-ash-200 hover:border-ember-500/40"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            </div>
          )}

          {previewMode && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/35 bg-cyan-500/[0.07] px-4 py-2.5 text-xs text-cyan-100">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-cyan-300" />
                <span>
                  Viewing <strong>sample preview data</strong>. Submissions stay local and will not touch your Google Sheet.
                </span>
              </div>
              <button
                type="button"
                onClick={handleTogglePreview}
                className="rounded-lg border border-cyan-400/40 bg-obsidian-950/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-cyan-200 hover:bg-cyan-500/15"
              >
                Exit Preview
              </button>
            </div>
          )}

          {/* Mobile Quick Switcher */}
          <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl border border-obsidian-700 bg-obsidian-900 p-1 font-mono text-[11px] lg:hidden">
            {(
              [
                { id: "quest", label: "Quest" },
                { id: "mastery", label: "Mastery" },
                { id: "chronicle", label: "Chronicle" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileTab(tab.id)}
                className={`rounded-lg py-2 uppercase tracking-[0.12em] transition-colors ${
                  mobileTab === tab.id
                    ? "bg-ember-500/20 text-ember-200"
                    : "text-ash-400 hover:text-ash-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Two-Column Command Console */}
          <div className="grid gap-5 lg:grid-cols-[400px_1fr] xl:grid-cols-[420px_1fr]">
            {/* Left Column: HUD + Quest Form */}
            <div
              className={`space-y-5 lg:block ${
                mobileTab === "quest" ? "block" : "hidden"
              }`}
            >
              <CharacterPanel
                levelProgress={levelProgress}
                streakStats={streakStats}
                totalHours={totalHours}
                activeDaysCount={activeDaysCount}
              />
              <DailyQuestForm
                existingEntries={activeEntries}
                onSubmit={handleSubmitQuest}
                todayLogged={streakStats.todayLogged}
                previewMode={previewMode}
              />
            </div>

            {/* Right Column: Mastery + Heatmap + History */}
            <div className="space-y-5">
              <div
                className={`space-y-5 lg:block ${
                  mobileTab === "mastery" ? "block" : "hidden"
                }`}
              >
                <CategoryMastery stats={categoryMastery} />
                <ActivityHeatmap entries={activeEntries} />
              </div>

              <div
                className={`lg:block ${
                  mobileTab === "chronicle" ? "block" : "hidden"
                }`}
              >
                <QuestHistory
                  entries={previewMode ? activeEntries : sheetEntries}
                  pendingEntries={previewMode ? [] : pendingEntries}
                  onRetryPending={(entry) => void handleRetryPending(entry)}
                  onDiscardPending={handleDiscardPending}
                  retryingId={retryingId}
                />
              </div>
            </div>
          </div>
        </main>

        <footer className="border-t border-obsidian-700/60 bg-obsidian-950/70 py-4">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 font-mono text-[10px] text-ash-500 sm:px-6">
            <span>IRON LEDGER · Stay consistent. Feed the ember.</span>
            <a
              href="https://docs.google.com/spreadsheets/d/1B0kOU3ZHSPXo5k91NJSOEidstXZZyT1nDXk7jzHDXFE/edit"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-ash-400 transition-colors hover:text-ember-300"
            >
              Target Sheet
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </footer>
      </div>

      <QuestCompleteModal
        info={completeInfo}
        onClose={() => setCompleteInfo(null)}
      />
    </div>
  );
}
