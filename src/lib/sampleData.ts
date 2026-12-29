import { getLocalDateString, getXpForHours, shiftDateString } from "./quest";
import { HoursOption, QuestCategory, QuestLogEntry } from "./types";

interface SeedRow {
  daysAgo: number;
  hoursWorked: HoursOption;
  category: QuestCategory[];
  whatIDid: string;
  accomplished: string;
  blockers: string;
  streakCount: number;
}

const SAMPLE_SEEDS: SeedRow[] = [
  {
    daysAgo: 1,
    hoursWorked: "2h",
    category: ["AutoForge-ML"],
    whatIDid: "Benchmarked feature selection pipeline across 3 tabular datasets and pruned redundant encodings.",
    accomplished: "Reduced training latency by 31% without losing validation F1.",
    blockers: "Sparse categorical columns triggered unstable fold splits.",
    streakCount: 6,
  },
  {
    daysAgo: 2,
    hoursWorked: "3h+",
    category: ["INTERVALS", "Technical foundations"],
    whatIDid: "Built spaced-repetition scheduler edge-case tests and profiled Postgres query plans.",
    accomplished: "Zero N+1 queries left on the review deck endpoint; p95 dropped to 42ms.",
    blockers: "",
    streakCount: 5,
  },
  {
    daysAgo: 3,
    hoursWorked: "2h",
    category: ["AutoForge-ML"],
    whatIDid: "Wired experiment metadata logging and reproducible seed snapshots into the CLI runner.",
    accomplished: "Full run lineage now exports cleanly to JSON artifacts.",
    blockers: "Minor schema drift between legacy run configs and v2 validator.",
    streakCount: 4,
  },
  {
    daysAgo: 4,
    hoursWorked: "1h",
    category: ["Academics / DSA"],
    whatIDid: "Solved 3 dynamic programming problems (LIS variants and partition DP) with dry-run tables.",
    accomplished: "Nailed bottom-up space optimization from O(n²) to O(n) on first try.",
    blockers: "Off-by-one boundary condition on the initial transition.",
    streakCount: 3,
  },
  {
    daysAgo: 5,
    hoursWorked: "2h",
    category: ["INTERVALS"],
    whatIDid: "Implemented optimistic UI updates and offline retry handling for daily card grading.",
    accomplished: "Review sessions feel instantaneous even on throttled mobile networks.",
    blockers: "",
    streakCount: 2,
  },
  {
    daysAgo: 6,
    hoursWorked: "1h",
    category: ["Technical foundations"],
    whatIDid: "Reviewed TCP congestion control states and read Raft leader election notes.",
    accomplished: "Summarized slow start vs AIMD trade-offs in personal architecture notes.",
    blockers: "",
    streakCount: 1,
  },
  {
    daysAgo: 7,
    hoursWorked: "0h",
    category: [],
    whatIDid: "Recovery day after heavy exam week.",
    accomplished: "Reset sleep schedule and cleared task backlog.",
    blockers: "Fatigue.",
    streakCount: 0,
  },
  {
    daysAgo: 8,
    hoursWorked: "3h+",
    category: ["AutoForge-ML", "INTERVALS"],
    whatIDid: "Refactored model evaluation harness and shipped keyboard shortcuts for interval review.",
    accomplished: "Two milestones closed before midnight.",
    blockers: "Context switching slowed the middle hour.",
    streakCount: 4,
  },
  {
    daysAgo: 9,
    hoursWorked: "2h",
    category: ["AutoForge-ML"],
    whatIDid: "Added cross-validation stratification guards for imbalanced target distributions.",
    accomplished: "Eliminated NaN ROC-AUC crashes on tiny minority classes.",
    blockers: "",
    streakCount: 3,
  },
  {
    daysAgo: 10,
    hoursWorked: "1h",
    category: ["Academics / DSA"],
    whatIDid: "Practiced Dijkstra and Bellman-Ford shortest-path derivations and complexity proofs.",
    accomplished: "Clean template committed to study repo.",
    blockers: "",
    streakCount: 2,
  },
  {
    daysAgo: 11,
    hoursWorked: "2h",
    category: ["Technical foundations"],
    whatIDid: "Built a minimal HTTP keep-alive benchmark script to inspect socket reuse behavior.",
    accomplished: "Measured 4x throughput lift with connection pooling enabled.",
    blockers: "Local firewall reset bursts above 500 concurrent sockets.",
    streakCount: 1,
  },
  {
    daysAgo: 14,
    hoursWorked: "2h",
    category: ["INTERVALS"],
    whatIDid: "Designed deck mastery heatmap aggregation endpoint and caching strategy.",
    accomplished: "Endpoint returns 90-day payload under 8KB gzipped.",
    blockers: "",
    streakCount: 2,
  },
  {
    daysAgo: 15,
    hoursWorked: "1h",
    category: ["AutoForge-ML"],
    whatIDid: "Cleaned dataset loader interface and documented preprocessing contracts.",
    accomplished: "Cut onboarding steps for new CSV adapters in half.",
    blockers: "",
    streakCount: 1,
  },
  {
    daysAgo: 19,
    hoursWorked: "3h+",
    category: ["Technical foundations", "AutoForge-ML"],
    whatIDid: "Studied vectorization bottlenecks and replaced Python loops with NumPy broadcasts.",
    accomplished: "Preprocessing step dropped from 18s to 1.4s.",
    blockers: "",
    streakCount: 3,
  },
  {
    daysAgo: 20,
    hoursWorked: "2h",
    category: ["INTERVALS"],
    whatIDid: "Polished dark theme card typography and keyboard focus rings.",
    accomplished: "Full session navigable without touching the mouse.",
    blockers: "",
    streakCount: 2,
  },
  {
    daysAgo: 21,
    hoursWorked: "1h",
    category: ["Academics / DSA"],
    whatIDid: "Worked through monotonic stack problems and range-query basics.",
    accomplished: "Internalized next-greater-element invariant.",
    blockers: "",
    streakCount: 1,
  },
];

export function createSampleLogs(): QuestLogEntry[] {
  const today = getLocalDateString();
  return SAMPLE_SEEDS.map((seed, idx) => {
    const date = shiftDateString(today, -seed.daysAgo);
    return {
      id: `sample-${idx}-${date}`,
      date,
      timestamp: `${date}T21:15:00.000Z`,
      hoursWorked: seed.hoursWorked,
      category: seed.category,
      whatIDid: seed.whatIDid,
      accomplished: seed.accomplished,
      blockers: seed.blockers,
      xpEarned: getXpForHours(seed.hoursWorked),
      streakCount: seed.streakCount,
    };
  });
}
