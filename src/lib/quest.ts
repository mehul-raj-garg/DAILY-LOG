import {
  CategoryMasteryStat,
  HeatmapDay,
  HOURS_OPTIONS,
  HoursOption,
  LevelProgress,
  QUEST_CATEGORIES,
  QuestCategory,
  QuestLogEntry,
  RANKS,
  StreakStats,
} from "./types";

const XP_BY_HOURS: Record<HoursOption, number> = {
  "0h": 0,
  "1h": 50,
  "2h": 120,
  "3h+": 200,
};

const NUMERIC_HOURS: Record<HoursOption, number> = {
  "0h": 0,
  "1h": 1,
  "2h": 2,
  "3h+": 3,
};

export function getXpForHours(hours: HoursOption): number {
  return XP_BY_HOURS[hours] ?? 0;
}

export function getNumericHours(hours: HoursOption): number {
  return NUMERIC_HOURS[hours] ?? 0;
}

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateString(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

export function shiftDateString(dateStr: string, deltaDays: number): string {
  const dt = parseDateString(dateStr) ?? new Date();
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateString(dt);
}

export function diffDays(fromDate: string, toDate: string): number {
  const a = parseDateString(fromDate);
  const b = parseDateString(toDate);
  if (!a || !b) return 0;
  const ms = b.getTime() - a.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function normalizeDate(raw: unknown): string {
  if (raw == null) return getLocalDateString();
  const str = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str;
  }
  const isoPrefix = /^(\d{4}-\d{2}-\d{2})[T\s]/.exec(str);
  if (isoPrefix) {
    // Google Sheets serializes date cells in UTC midnight or local TZ offset;
    // try parsing as Date and reading local YYYY-MM-DD when it has a timezone suffix.
    if (/(Z|[+-]\d{2}:?\d{2})$/.test(str)) {
      const parsed = new Date(str);
      if (!Number.isNaN(parsed.getTime())) {
        return getLocalDateString(parsed);
      }
    }
    return isoPrefix[1];
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return getLocalDateString(parsed);
  }
  return getLocalDateString();
}

export function normalizeHours(raw: unknown): HoursOption {
  const str = String(raw ?? "").trim().toLowerCase();
  if (str === "3h+" || str === "3+" || str.startsWith("3") || Number(str) >= 3) {
    return "3h+";
  }
  if (str === "2h" || str === "2" || Number(str) === 2) {
    return "2h";
  }
  if (str === "1h" || str === "1" || Number(str) === 1) {
    return "1h";
  }
  return "0h";
}

function matchCategory(token: string): QuestCategory | null {
  const cleaned = token.trim().toLowerCase();
  if (!cleaned) return null;
  for (const cat of QUEST_CATEGORIES) {
    if (cat.toLowerCase() === cleaned) return cat;
  }
  if (cleaned.includes("autoforge") || cleaned === "ml") return "AutoForge-ML";
  if (cleaned.includes("interval")) return "INTERVALS";
  if (cleaned.includes("foundation") || cleaned.includes("technical")) {
    return "Technical foundations";
  }
  if (cleaned.includes("academic") || cleaned.includes("dsa")) {
    return "Academics / DSA";
  }
  return null;
}

export function normalizeCategories(raw: unknown): QuestCategory[] {
  const items: string[] = Array.isArray(raw)
    ? raw.map((x) => String(x))
    : typeof raw === "string"
      ? raw.split(/[,;|]/g)
      : [];

  const matched = new Set<QuestCategory>();
  for (const item of items) {
    const cat = matchCategory(item);
    if (cat) matched.add(cat);
  }
  return Array.from(matched);
}

function pickField(row: Record<string, unknown>, keys: string[]): unknown {
  for (const key of keys) {
    if (key in row && row[key] !== undefined && row[key] !== null) {
      return row[key];
    }
  }
  const lowerMap = new Map<string, unknown>();
  for (const [k, v] of Object.entries(row)) {
    lowerMap.set(k.trim().toLowerCase(), v);
  }
  for (const key of keys) {
    const found = lowerMap.get(key.trim().toLowerCase());
    if (found !== undefined && found !== null) {
      return found;
    }
  }
  return undefined;
}

export function mapSheetRowToEntry(
  row: Record<string, unknown>,
  index: number
): QuestLogEntry {
  const rawDate = pickField(row, ["Date", "date"]);
  const rawTimestamp = pickField(row, ["Timestamp", "timestamp"]);
  const rawHours = pickField(row, ["Hours Worked", "hoursWorked", "hours_worked", "hours"]);
  const rawCategory = pickField(row, ["Category", "category", "Categories", "categories"]);
  const rawWhatIDid = pickField(row, ["What I Did", "whatIDid", "what_i_did", "details"]);
  const rawAccomplished = pickField(row, ["Accomplished", "accomplished", "reward"]);
  const rawBlockers = pickField(row, ["Blockers", "blockers", "debuff"]);
  const rawXp = pickField(row, ["XP Earned", "xpEarned", "xp_earned", "xp"]);
  const rawStreak = pickField(row, ["Streak Count", "streakCount", "streak_count", "streak"]);

  const date = normalizeDate(rawDate ?? rawTimestamp);
  const hoursWorked = normalizeHours(rawHours);
  const parsedXp = Number(rawXp);
  const xpEarned =
    Number.isFinite(parsedXp) && rawXp !== "" && rawXp !== undefined
      ? parsedXp
      : getXpForHours(hoursWorked);
  const parsedStreak = Number(rawStreak);
  const streakCount = Number.isFinite(parsedStreak) ? Math.max(0, Math.round(parsedStreak)) : 0;

  const timestamp =
    rawTimestamp !== undefined && String(rawTimestamp).trim() !== ""
      ? String(rawTimestamp).trim()
      : `${date}T12:00:00.000Z`;

  return {
    id: `sheet-${date}-${timestamp}-${index}`,
    date,
    timestamp,
    hoursWorked,
    category: normalizeCategories(rawCategory),
    whatIDid: String(rawWhatIDid ?? "").trim(),
    accomplished: String(rawAccomplished ?? "").trim(),
    blockers: String(rawBlockers ?? "").trim(),
    xpEarned,
    streakCount,
  };
}

export function sortEntriesNewestFirst(entries: QuestLogEntry[]): QuestLogEntry[] {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    const ta = Date.parse(a.timestamp);
    const tb = Date.parse(b.timestamp);
    if (!Number.isNaN(ta) && !Number.isNaN(tb) && ta !== tb) {
      return tb - ta;
    }
    return b.timestamp.localeCompare(a.timestamp);
  });
}

/**
 * Progressive level curve:
 * Lv 1 -> 2: 200 XP
 * Lv 2 -> 3: 280 XP
 * Lv n -> n+1: 200 + (n - 1) * 80 XP
 */
export function xpRequiredForLevel(level: number): number {
  return 200 + (Math.max(1, level) - 1) * 80;
}

export function computeLevelProgress(totalXp: number): LevelProgress {
  const safeXp = Math.max(0, Math.round(totalXp));
  let level = 1;
  let remaining = safeXp;
  let needed = xpRequiredForLevel(level);

  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = xpRequiredForLevel(level);
  }

  let rank = RANKS[0];
  let nextRank: (typeof RANKS)[number] | null = null;
  for (let i = 0; i < RANKS.length; i++) {
    if (level >= RANKS[i].minLevel) {
      rank = RANKS[i];
      nextRank = RANKS[i + 1] ?? null;
    }
  }

  return {
    level,
    totalXp: safeXp,
    currentLevelXp: remaining,
    xpForNextLevel: needed,
    progressPercent: Math.min(100, Math.round((remaining / needed) * 100)),
    rank,
    nextRank,
  };
}

/**
 * Groups logs by YYYY-MM-DD to evaluate streaks cleanly even if multiple logs occur in one day.
 */
function summarizeDays(entries: QuestLogEntry[]) {
  const byDate = new Map<
    string,
    { hours: number; xp: number; active: boolean; categories: Set<QuestCategory>; count: number }
  >();

  for (const entry of entries) {
    const existing = byDate.get(entry.date) ?? {
      hours: 0,
      xp: 0,
      active: false,
      categories: new Set<QuestCategory>(),
      count: 0,
    };
    const h = getNumericHours(entry.hoursWorked);
    existing.hours += h;
    existing.xp += entry.xpEarned;
    if (h >= 1) existing.active = true;
    for (const c of entry.category) existing.categories.add(c);
    existing.count += 1;
    byDate.set(entry.date, existing);
  }

  return byDate;
}

export function computeStreakStats(
  entries: QuestLogEntry[],
  today: string = getLocalDateString()
): StreakStats {
  const dayMap = summarizeDays(entries);
  const activeDates = Array.from(dayMap.entries())
    .filter(([, info]) => info.active)
    .map(([d]) => d)
    .sort();

  const todayInfo = dayMap.get(today);
  const todayLogged = Boolean(todayInfo && todayInfo.count > 0);
  const todayIsActive = Boolean(todayInfo && todayInfo.active);

  if (activeDates.length === 0) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      todayLogged,
      todayIsActive,
      streakAtRisk: false,
      lastActiveDate: null,
    };
  }

  // Compute best streak across all recorded active dates
  let bestStreak = 1;
  let running = 1;
  for (let i = 1; i < activeDates.length; i++) {
    if (diffDays(activeDates[i - 1], activeDates[i]) === 1) {
      running += 1;
      if (running > bestStreak) bestStreak = running;
    } else {
      running = 1;
    }
  }

  const lastActiveDate = activeDates[activeDates.length - 1];

  // If today was logged explicitly as 0h rest day (with no active log today), reset current streak to 0.
  if (todayLogged && !todayIsActive) {
    return {
      currentStreak: 0,
      bestStreak,
      todayLogged,
      todayIsActive,
      streakAtRisk: false,
      lastActiveDate,
    };
  }

  let anchor: string | null = null;
  let streakAtRisk = false;

  if (todayIsActive) {
    anchor = today;
  } else {
    const yesterday = shiftDateString(today, -1);
    if (dayMap.get(yesterday)?.active) {
      anchor = yesterday;
      streakAtRisk = true;
    }
  }

  let currentStreak = 0;
  if (anchor) {
    let cursor = anchor;
    while (dayMap.get(cursor)?.active) {
      currentStreak += 1;
      cursor = shiftDateString(cursor, -1);
    }
  }

  return {
    currentStreak,
    bestStreak: Math.max(bestStreak, currentStreak),
    todayLogged,
    todayIsActive,
    streakAtRisk,
    lastActiveDate,
  };
}

/**
 * Computes what the streak count WILL be when logging a new entry on `date` with `hoursWorked`.
 */
export function predictStreakForNewLog(
  existingEntries: QuestLogEntry[],
  date: string,
  hoursWorked: HoursOption
): number {
  const hypothetical: QuestLogEntry = {
    id: "__predict__",
    date,
    timestamp: new Date().toISOString(),
    hoursWorked,
    category: [],
    whatIDid: "",
    accomplished: "",
    blockers: "",
    xpEarned: getXpForHours(hoursWorked),
    streakCount: 0,
  };
  return computeStreakStats([...existingEntries, hypothetical], date).currentStreak;
}

export function computeCategoryMastery(
  entries: QuestLogEntry[],
  today: string = getLocalDateString()
): CategoryMasteryStat[] {
  const stats = new Map<
    QuestCategory,
    { xp: number; hours: number; sessions: number; lastDate: string | null }
  >();

  for (const cat of QUEST_CATEGORIES) {
    stats.set(cat, { xp: 0, hours: 0, sessions: 0, lastDate: null });
  }

  let totalAllocatedXp = 0;

  for (const entry of entries) {
    const h = getNumericHours(entry.hoursWorked);
    if (h <= 0 || entry.category.length === 0) continue;

    const splitCount = entry.category.length;
    const xpShare = entry.xpEarned / splitCount;
    const hoursShare = h / splitCount;

    for (const cat of entry.category) {
      const bucket = stats.get(cat);
      if (!bucket) continue;
      bucket.xp += xpShare;
      bucket.hours += hoursShare;
      bucket.sessions += 1;
      if (!bucket.lastDate || entry.date > bucket.lastDate) {
        bucket.lastDate = entry.date;
      }
      totalAllocatedXp += xpShare;
    }
  }

  const rawList: CategoryMasteryStat[] = QUEST_CATEGORIES.map((category) => {
    const b = stats.get(category)!;
    const xp = Math.round(b.xp);
    const hours = Math.round(b.hours * 10) / 10;
    const daysSinceLast = b.lastDate ? Math.max(0, diffDays(b.lastDate, today)) : null;

    // Each category mastery tier = 250 XP
    const tierSize = 250;
    const masteryLevel = Math.floor(xp / tierSize) + 1;
    const masteryPercent = Math.round(((xp % tierSize) / tierSize) * 100);
    const sharePercent =
      totalAllocatedXp > 0 ? Math.round((b.xp / totalAllocatedXp) * 100) : 0;

    return {
      category,
      xp,
      hours,
      sessions: b.sessions,
      lastPracticedDate: b.lastDate,
      daysSinceLast,
      sharePercent,
      masteryLevel,
      masteryPercent,
      isNeglected: false,
    };
  });

  // Mark neglected categories: untouched >= 5 days when there is activity, or the single lowest XP category once total logs >= 3
  const activeLogCount = entries.filter((e) => getNumericHours(e.hoursWorked) >= 1).length;
  const maxXp = Math.max(...rawList.map((s) => s.xp));
  const minXp = Math.min(...rawList.map((s) => s.xp));

  return rawList.map((item) => {
    const stale =
      activeLogCount >= 2 &&
      (item.daysSinceLast === null || item.daysSinceLast >= 5);
    const lagging = activeLogCount >= 3 && maxXp > minXp && item.xp === minXp;
    return {
      ...item,
      isNeglected: stale || lagging,
    };
  });
}

export function buildHeatmapDays(
  entries: QuestLogEntry[],
  daysCount: number = 90,
  today: string = getLocalDateString()
): HeatmapDay[] {
  const dayMap = summarizeDays(entries);
  const result: HeatmapDay[] = [];

  for (let offset = daysCount - 1; offset >= 0; offset--) {
    const date = shiftDateString(today, -offset);
    const info = dayMap.get(date);
    const hours = info?.hours ?? 0;
    const xp = info?.xp ?? 0;
    const hasLog = Boolean(info && info.count > 0);
    const isRestDay = hasLog && hours === 0;

    let intensity: 0 | 1 | 2 | 3 = 0;
    if (hours >= 3) intensity = 3;
    else if (hours >= 2) intensity = 2;
    else if (hours >= 1) intensity = 1;

    const parsed = parseDateString(date);
    const label = parsed
      ? parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" })
      : date;

    result.push({
      date,
      label,
      hours,
      xp,
      intensity,
      hasLog,
      isRestDay,
      categories: info ? Array.from(info.categories) : [],
      entriesCount: info?.count ?? 0,
    });
  }

  return result;
}

export function formatDisplayDate(dateStr: string): string {
  const dt = parseDateString(dateStr);
  if (!dt) return dateStr;
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatDisplayTime(timestamp: string): string {
  const ms = Date.parse(timestamp);
  if (Number.isNaN(ms)) return "";
  return new Date(ms).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function getIntensityLabel(intensity: 0 | 1 | 2 | 3): string {
  return HOURS_OPTIONS.find((o) => o.intensity === intensity)?.label ?? "0h";
}

export function getMotivationalLine(hours: HoursOption, streak: number, leveledUp: boolean): string {
  if (hours === "0h") {
    return "Rest logged. Recover your stamina—tomorrow the bonfire awaits.";
  }
  if (leveledUp) {
    return "A new threshold broken. Your discipline sharpens like tempered steel.";
  }
  if (streak >= 14) {
    return "An unbroken flame burns bright. Relentless consistency forges mastery.";
  }
  if (streak >= 7) {
    return "Seven-day vanguard. Keep feeding the ember—momentum is yours.";
  }
  if (hours === "3h+") {
    return "Major encounter felled. Heavy hours compound faster than talent alone.";
  }
  if (hours === "2h") {
    return "Solid expedition complete. Another stone laid in your citadel.";
  }
  return "The smallest blade still moves the mountain. See you tomorrow.";
}
