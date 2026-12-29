import { QuestLogEntry } from "./types";

const QUEUE_KEY = "daily-log:pending-queue:v1";

export function loadPendingQueue(): QuestLogEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePendingQueue(entries: QuestLogEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    if (entries.length === 0) {
      window.localStorage.removeItem(QUEUE_KEY);
    } else {
      window.localStorage.setItem(QUEUE_KEY, JSON.stringify(entries));
    }
  } catch {
    // Ignore storage quota / privacy mode errors gracefully.
  }
}

export function enqueuePendingEntry(entry: QuestLogEntry): QuestLogEntry[] {
  const current = loadPendingQueue();
  const next = [entry, ...current.filter((e) => e.id !== entry.id)];
  savePendingQueue(next);
  return next;
}

export function removePendingEntry(id: string): QuestLogEntry[] {
  const current = loadPendingQueue();
  const next = current.filter((e) => e.id !== id);
  savePendingQueue(next);
  return next;
}
