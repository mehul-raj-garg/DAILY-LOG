export type HoursOption = "0h" | "1h" | "2h" | "3h+";

export const HOURS_OPTIONS: ReadonlyArray<{
  value: HoursOption;
  label: string;
  subtitle: string;
  xp: number;
  numericHours: number;
  intensity: 0 | 1 | 2 | 3;
}> = [
  {
    value: "0h",
    label: "0h",
    subtitle: "Rest / Missed",
    xp: 0,
    numericHours: 0,
    intensity: 0,
  },
  {
    value: "1h",
    label: "1h",
    subtitle: "Skirmish",
    xp: 50,
    numericHours: 1,
    intensity: 1,
  },
  {
    value: "2h",
    label: "2h",
    subtitle: "Expedition",
    xp: 120,
    numericHours: 2,
    intensity: 2,
  },
  {
    value: "3h+",
    label: "3h+",
    subtitle: "Boss Raid",
    xp: 200,
    numericHours: 3,
    intensity: 3,
  },
] as const;

export const QUEST_CATEGORIES = [
  "AutoForge-ML",
  "INTERVALS",
  "Technical foundations",
  "Academics / DSA",
] as const;

export type QuestCategory = (typeof QUEST_CATEGORIES)[number];

export interface CategoryMeta {
  name: QuestCategory;
  shortLabel: string;
  code: string;
  accentHex: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  barClass: string;
  dotClass: string;
}

export const CATEGORY_META: Record<QuestCategory, CategoryMeta> = {
  "AutoForge-ML": {
    name: "AutoForge-ML",
    shortLabel: "AutoForge-ML",
    code: "ML",
    accentHex: "#d4a33b",
    bgClass: "bg-amber-500/10",
    borderClass: "border-amber-500/30",
    textClass: "text-amber-300",
    barClass: "bg-gradient-to-r from-amber-700 via-amber-500 to-amber-300",
    dotClass: "bg-amber-400",
  },
  INTERVALS: {
    name: "INTERVALS",
    shortLabel: "INTERVALS",
    code: "INT",
    accentHex: "#5bb5c4",
    bgClass: "bg-cyan-500/10",
    borderClass: "border-cyan-500/30",
    textClass: "text-cyan-300",
    barClass: "bg-gradient-to-r from-cyan-800 via-cyan-600 to-cyan-300",
    dotClass: "bg-cyan-400",
  },
  "Technical foundations": {
    name: "Technical foundations",
    shortLabel: "Tech Foundations",
    code: "FND",
    accentHex: "#5ab393",
    bgClass: "bg-emerald-500/10",
    borderClass: "border-emerald-500/30",
    textClass: "text-emerald-300",
    barClass: "bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-300",
    dotClass: "bg-emerald-400",
  },
  "Academics / DSA": {
    name: "Academics / DSA",
    shortLabel: "Academics / DSA",
    code: "DSA",
    accentHex: "#a78bd4",
    bgClass: "bg-violet-500/10",
    borderClass: "border-violet-500/30",
    textClass: "text-violet-300",
    barClass: "bg-gradient-to-r from-violet-800 via-violet-500 to-violet-300",
    dotClass: "bg-violet-400",
  },
};

export interface QuestLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO string or sheet timestamp string
  hoursWorked: HoursOption;
  category: QuestCategory[];
  whatIDid: string;
  accomplished: string;
  blockers: string;
  xpEarned: number;
  streakCount: number;
  pendingSync?: boolean;
  syncError?: string;
}

export interface QuestLogSubmitPayload {
  date: string;
  hoursWorked: HoursOption;
  category: QuestCategory[];
  whatIDid: string;
  accomplished: string;
  blockers: string;
  xpEarned: number;
  streakCount: number;
}

export interface LogsApiResponse {
  ok: boolean;
  count?: number;
  logs?: Record<string, unknown>[];
  error?: string;
  code?: "NOT_CONFIGURED" | "UPSTREAM_ERROR" | "INVALID_REQUEST";
}

export interface RankInfo {
  title: "Novice" | "Apprentice" | "Engineer" | "Architect" | "Grandmaster";
  epithet: string;
  minLevel: number;
  accentClass: string;
}

export const RANKS: ReadonlyArray<RankInfo> = [
  {
    title: "Novice",
    epithet: "Unkindled Initiate",
    minLevel: 1,
    accentClass: "text-ash-200",
  },
  {
    title: "Apprentice",
    epithet: "Ashen Craftsman",
    minLevel: 3,
    accentClass: "text-cyan-300",
  },
  {
    title: "Engineer",
    epithet: "Iron Builder",
    minLevel: 6,
    accentClass: "text-emerald-300",
  },
  {
    title: "Architect",
    epithet: "Keeper of Systems",
    minLevel: 10,
    accentClass: "text-amber-300",
  },
  {
    title: "Grandmaster",
    epithet: "Lord of the Forge",
    minLevel: 15,
    accentClass: "text-ember-200",
  },
];

export interface LevelProgress {
  level: number;
  totalXp: number;
  currentLevelXp: number;
  xpForNextLevel: number;
  progressPercent: number;
  rank: RankInfo;
  nextRank: RankInfo | null;
}

export interface StreakStats {
  currentStreak: number;
  bestStreak: number;
  todayLogged: boolean;
  todayIsActive: boolean;
  streakAtRisk: boolean;
  lastActiveDate: string | null;
}

export interface CategoryMasteryStat {
  category: QuestCategory;
  xp: number;
  hours: number;
  sessions: number;
  lastPracticedDate: string | null;
  daysSinceLast: number | null;
  sharePercent: number;
  masteryLevel: number;
  masteryPercent: number;
  isNeglected: boolean;
}

export interface HeatmapDay {
  date: string;
  label: string;
  hours: number;
  xp: number;
  intensity: 0 | 1 | 2 | 3;
  hasLog: boolean;
  isRestDay: boolean;
  categories: QuestCategory[];
  entriesCount: number;
}
