// Source of truth for scoring rules. Mirrors Framework + FrameworkConfig seed in
// supabase/migrations/0002_seed_frameworks.sql. Nothing in the engine hardcodes numbers.

export type RoleCode = "SL" | "AF" | "SR" | "TL" | "LF";
export type TierName = "Diamond" | "Gold" | "Silver" | "Bronze" | "Participation";

export interface RoleRule { code: RoleCode; multiplier: number; cap: number }
export interface TierRule {
  tier: TierName;
  minPct: number;
  /** "actual" = actual_max_obtainable (floats with extra sessions); number = fixed denominator */
  denom: "actual" | number;
  requiresSpecial?: boolean;
}
export interface Framework {
  id: string;
  prefix: "C1" | "C2" | "Y2";
  name: string;
  active: boolean;
  roles: RoleRule[];
  ratingMax: number;
  attendancePerSession: number;
  baselineSessions: number;
  moduleProgress: { count: number; max: number };
  finalEntry: { traits: number; proactiveness: number; initiative: number };
  discretionaryMax: number;
  projectMax: number;
  specialMax: number;
  tiers: TierRule[];
}

const Y1_TIERS = (): TierRule[] => [
  { tier: "Diamond", minPct: 70, denom: "actual" },
  { tier: "Gold", minPct: 60, denom: "actual" },
  { tier: "Silver", minPct: 50, denom: "actual" },
  { tier: "Bronze", minPct: 25, denom: "actual" },
  { tier: "Participation", minPct: 13.64, denom: "actual" },
];

export const FRAMEWORKS: Record<string, Framework> = {
  C1_Dinesh_LF_attendance15: {
    id: "C1_Dinesh_LF_attendance15", prefix: "C1", name: "Course 1 (Y1 Sem 1)", active: true,
    roles: [
      { code: "SL", multiplier: 10, cap: 3 }, { code: "AF", multiplier: 10, cap: 3 },
      { code: "SR", multiplier: 10, cap: 3 }, { code: "TL", multiplier: 8, cap: 3 },
      { code: "LF", multiplier: 8, cap: 2 },
    ],
    ratingMax: 5, attendancePerSession: 15, baselineSessions: 15,
    moduleProgress: { count: 3, max: 50 },
    finalEntry: { traits: 34, proactiveness: 33, initiative: 33 },
    discretionaryMax: 100, projectMax: 100, specialMax: 0, tiers: Y1_TIERS(),
  },
  C2_Dinesh_noLF_attendance15: {
    id: "C2_Dinesh_noLF_attendance15", prefix: "C2", name: "Course 2 (Y1 Sem 2)", active: true,
    // OPEN QUESTION (briefing §08.4): caps assumed 3 until Geetanjali confirms. Edit here + FrameworkConfig only.
    roles: [
      { code: "SL", multiplier: 10, cap: 3 }, { code: "AF", multiplier: 10, cap: 3 },
      { code: "SR", multiplier: 10, cap: 3 }, { code: "TL", multiplier: 8, cap: 3 },
    ],
    ratingMax: 5, attendancePerSession: 15, baselineSessions: 11,
    moduleProgress: { count: 3, max: 50 },
    finalEntry: { traits: 34, proactiveness: 33, initiative: 33 },
    discretionaryMax: 100, projectMax: 100, specialMax: 0, tiers: Y1_TIERS(),
  },
  Y2_Revised_v1: {
    id: "Y2_Revised_v1", prefix: "Y2", name: "Year 2 Revised (inactive)", active: false,
    roles: [
      { code: "SL", multiplier: 10, cap: 2 }, { code: "AF", multiplier: 10, cap: 2 },
      { code: "SR", multiplier: 10, cap: 2 }, { code: "TL", multiplier: 8, cap: 3 },
    ],
    ratingMax: 5, attendancePerSession: 0, baselineSessions: 0,
    moduleProgress: { count: 0, max: 0 },
    finalEntry: { traits: 0, proactiveness: 0, initiative: 0 },
    discretionaryMax: 0, projectMax: 100, specialMax: 300,
    tiers: [
      { tier: "Diamond", minPct: 75, denom: 820, requiresSpecial: true },
      { tier: "Gold", minPct: 50, denom: 520 },
      { tier: "Silver", minPct: 40, denom: 520 },
      { tier: "Bronze", minPct: 25, denom: 520 },
    ],
  },
};

export const getFramework = (id: string): Framework => {
  const f = FRAMEWORKS[id];
  if (!f) throw new Error(`Unknown framework_id: ${id}`);
  return f;
};
