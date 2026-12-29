"use client";

import { Cloud, CloudOff, Eye, RefreshCw, ShieldAlert, Sword } from "lucide-react";

export type SyncStatus = "loading" | "synced" | "not_configured" | "error" | "preview";

interface HeaderHudProps {
  syncStatus: SyncStatus;
  pendingCount: number;
  lastSyncedAt: string | null;
  previewMode: boolean;
  onRefresh: () => void;
  onTogglePreview: () => void;
  isRefreshing: boolean;
}

export default function HeaderHud({
  syncStatus,
  pendingCount,
  lastSyncedAt,
  previewMode,
  onRefresh,
  onTogglePreview,
  isRefreshing,
}: HeaderHudProps) {
  const statusChip = (() => {
    if (previewMode) {
      return {
        label: "Preview Data",
        icon: <Eye className="h-3.5 w-3.5 text-cyan-300" />,
        classes: "border-cyan-500/35 bg-cyan-500/10 text-cyan-200",
      };
    }
    switch (syncStatus) {
      case "loading":
        return {
          label: "Syncing Sheet...",
          icon: <RefreshCw className="h-3.5 w-3.5 animate-spin text-ember-300" />,
          classes: "border-ember-500/30 bg-ember-500/10 text-ember-200",
        };
      case "synced":
        return {
          label: lastSyncedAt ? `Synced · ${lastSyncedAt}` : "Sheet Synced",
          icon: <Cloud className="h-3.5 w-3.5 text-verdigris-400" />,
          classes: "border-verdigris-500/30 bg-verdigris-900/50 text-emerald-200",
        };
      case "not_configured":
        return {
          label: "Setup Required",
          icon: <ShieldAlert className="h-3.5 w-3.5 text-ember-300" />,
          classes: "border-ember-500/35 bg-ember-500/10 text-ember-200",
        };
      default:
        return {
          label: "Offline / Error",
          icon: <CloudOff className="h-3.5 w-3.5 text-crimson-400" />,
          classes: "border-crimson-500/35 bg-crimson-900/60 text-red-200",
        };
    }
  })();

  return (
    <header className="sticky top-0 z-30 border-b border-obsidian-700/70 bg-obsidian-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-ember-500/40 bg-gradient-to-br from-ember-500/20 via-obsidian-900 to-obsidian-950 shadow-ember">
            <Sword className="h-[18px] w-[18px] text-ember-300" strokeWidth={1.8} />
          </div>
          <div className="leading-tight">
            <h1 className="font-display text-base font-semibold tracking-[0.14em] text-ash-100 sm:text-lg">
              IRON LEDGER
            </h1>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash-400">
              Daily Engineering Accountability
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pendingCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ember-500/40 bg-ember-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-ember-200">
              <span className="h-1.5 w-1.5 rounded-full bg-ember-300 animate-pulse" />
              {pendingCount} Queued
            </span>
          )}

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] ${statusChip.classes}`}
          >
            {statusChip.icon}
            <span className="hidden sm:inline">{statusChip.label}</span>
          </span>

          {(syncStatus === "not_configured" || syncStatus === "error" || previewMode) && (
            <button
              type="button"
              onClick={onTogglePreview}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                previewMode
                  ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
                  : "border-obsidian-700 bg-obsidian-850 text-ash-300 hover:border-ember-500/40 hover:text-ember-200"
              }`}
              title="Toggle sample preview data without touching your Google Sheet"
            >
              <Eye className="h-3.5 w-3.5" />
              {previewMode ? "Exit Preview" : "Preview"}
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing || previewMode}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-850 px-2.5 font-mono text-[11px] text-ash-300 transition-colors hover:border-ember-500/40 hover:text-ember-200 disabled:cursor-not-allowed disabled:opacity-45"
            title="Sync from Google Sheet"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Sync</span>
          </button>
        </div>
      </div>
    </header>
  );
}
