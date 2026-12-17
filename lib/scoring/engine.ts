import { Framework, RoleCode, TierName } from "./frameworks";

export interface RoleResult { role: RoleCode; sessionNo: number; rating: number }
export interface ScoreInput {
  /** session numbers the student was present in (orientation, regular and extra all count) */
  presentSessions: number[];
  /** one entry per role assignment, with that session's averaged peer rating (1.0-5.0) */
  roles: RoleResult[];
  moduleProgress: number[];
  finalEntry?: { traits: number; proactiveness: number; initiative: number } | null;
  discretionary?: number | null;
  project?: number | null;
  special?: number | null;
  /** extra sessions held in the course (raises the denominator by attendancePerSession each) */
  extraSessions: number;
}
export interface PointLine { rule_code: string; reason_text: string; points: number; session_no?: number }
export interface ScoreResult {
  lines: PointLine[];
  pots: Record<string, number>;
  grandTotal: number;
  actualMaxObtainable: number;
  percentage: number;
  tier: TierName | null;
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const pad = (n: number) => String(n).padStart(2, "0");

export function roleMax(f: Framework) { return f.roles.reduce((s, r) => s + r.multiplier * r.cap * f.ratingMax, 0); }

export function baseMax(f: Framework) {
  return roleMax(f) + f.moduleProgress.count * f.moduleProgress.max
    + f.finalEntry.traits + f.finalEntry.proactiveness + f.finalEntry.initiative
    + f.discretionaryMax + f.projectMax;
}

/** Dynamic denominator: floats up by attendancePerSession for every extra session. */
export function actualMaxObtainable(f: Framework, extraSessions: number) {
  return baseMax(f) + f.baselineSessions * f.attendancePerSession
    + extraSessions * f.attendancePerSession + f.specialMax;
}

/** Soft warning only (Test 5): true when assigning `role` again would exceed the cap. Never blocks. */
export function roleCapWarning(f: Framework, role: RoleCode, alreadyAssigned: number) {
  const rule = f.roles.find((r) => r.code === role);
  return !!rule && alreadyAssigned + 1 > rule.cap;
}

export function tierFor(f: Framework, grandTotal: number, actualMax: number, hasSpecial: boolean): TierName | null {
  for (const t of f.tiers) { // ordered best -> worst
    if (t.requiresSpecial && !hasSpecial) continue;
    const denom = t.denom === "actual" ? actualMax : t.denom;
    if (grandTotal / denom * 100 >= t.minPct - 1e-9) return t.tier;
  }
  return null;
}

export function computeScore(f: Framework, i: ScoreInput): ScoreResult {
  const lines: PointLine[] = [];
  const P = f.prefix;

  for (const s of i.presentSessions) {
    if (f.attendancePerSession) lines.push({ rule_code: `${P}.attendance.S${pad(s)}`, reason_text: `Attendance, session ${s}`, points: f.attendancePerSession, session_no: s });
  }

  // role points: multiplier x peer rating, only the first `cap` assignments per role score
  const used: Partial<Record<RoleCode, number>> = {};
  for (const ro of i.roles) {
    const rule = f.roles.find((x) => x.code === ro.role);
    if (!rule) continue; // role not in this framework (e.g. LF in Course 2)
    const n = (used[ro.role] = (used[ro.role] ?? 0) + 1);
    if (n > rule.cap) continue;
    lines.push({ rule_code: `${P}.${ro.role}.S${pad(ro.sessionNo)}`, reason_text: `${ro.role}, rated ${ro.rating}`, points: r2(rule.multiplier * ro.rating), session_no: ro.sessionNo });
  }

  i.moduleProgress.slice(0, f.moduleProgress.count).forEach((v, k) =>
    lines.push({ rule_code: `${P}.module${k + 1}.progress`, reason_text: `Module ${k + 1} progress`, points: Math.min(v, f.moduleProgress.max) }));

  if (i.finalEntry) {
    const fe = f.finalEntry;
    lines.push({ rule_code: `${P}.final.leadership_traits`, reason_text: "Final entry: leadership traits", points: Math.min(i.finalEntry.traits, fe.traits) });
    lines.push({ rule_code: `${P}.final.proactiveness`, reason_text: "Final entry: proactiveness", points: Math.min(i.finalEntry.proactiveness, fe.proactiveness) });
    lines.push({ rule_code: `${P}.final.initiative`, reason_text: "Final entry: initiative", points: Math.min(i.finalEntry.initiative, fe.initiative) });
  }
  if (i.discretionary != null && f.discretionaryMax) lines.push({ rule_code: `${P}.discretionary`, reason_text: "Direct discretionary", points: Math.min(i.discretionary, f.discretionaryMax) });
  if (i.project != null) lines.push({ rule_code: `${P}.project`, reason_text: "Team project", points: Math.min(i.project, f.projectMax) });
  if (i.special != null && f.specialMax) lines.push({ rule_code: `${P}.special`, reason_text: "Special assessment (LQA + SIG)", points: Math.min(i.special, f.specialMax) });

  const sum = (pred: (c: string) => boolean) => r2(lines.filter((l) => pred(l.rule_code)).reduce((s, l) => s + l.points, 0));
  const pots = {
    attendance: sum((c) => c.includes(".attendance.")),
    leadership: sum((c) => /\.(SL|AF|SR|TL|LF)\./.test(c)),
    facilitator: sum((c) => /\.(module\d|final|discretionary)/.test(c)),
    project: sum((c) => c.endsWith(".project")),
    special: sum((c) => c.endsWith(".special")),
  };
  const grandTotal = r2(lines.reduce((s, l) => s + l.points, 0));
  const actualMax = actualMaxObtainable(f, i.extraSessions);
  return {
    lines, pots, grandTotal, actualMaxObtainable: actualMax,
    percentage: r2((grandTotal / actualMax) * 100),
    tier: tierFor(f, grandTotal, actualMax, i.special != null),
  };
}
