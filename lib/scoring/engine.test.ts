import test from "node:test";
import assert from "node:assert/strict";
import { FRAMEWORKS } from "./frameworks";
import { actualMaxObtainable, baseMax, computeScore, roleCapWarning, tierFor } from "./engine";

const C1 = FRAMEWORKS.C1_Dinesh_LF_attendance15, C2 = FRAMEWORKS.C2_Dinesh_noLF_attendance15, Y2 = FRAMEWORKS.Y2_Revised_v1;

test("baselines: C1 1325, C2 1185, Y2 820 (520 base)", () => {
  assert.equal(actualMaxObtainable(C1, 0), 1325);
  assert.equal(actualMaxObtainable(C2, 0), 1185);
  assert.equal(actualMaxObtainable(Y2, 0), 820);
  assert.equal(baseMax(Y2), 520);
});

test("Test 1: C1 student traces to rule codes, 804/1325 = Gold", () => {
  const r = computeScore(C1, {
    presentSessions: Array.from({ length: 15 }, (_, k) => k + 1),
    roles: [
      { role: "SL", sessionNo: 3, rating: 4.5 }, { role: "AF", sessionNo: 4, rating: 4.5 },
      { role: "SR", sessionNo: 5, rating: 4 }, { role: "TL", sessionNo: 6, rating: 4.5 },
      { role: "LF", sessionNo: 7, rating: 4 },
    ],
    moduleProgress: [46, 46, 46], finalEntry: { traits: 30, proactiveness: 29, initiative: 29 },
    discretionary: 75, project: 80, extraSessions: 0,
  });
  assert.equal(r.grandTotal, 804);
  assert.equal(r.tier, "Gold");
  assert.ok(r.lines.every((l) => l.rule_code && l.reason_text));
});

test("Test 5: 4th SL assignment warns but is allowed", () => {
  assert.equal(roleCapWarning(C1, "SL", 3), true);
  assert.equal(roleCapWarning(C1, "SL", 2), false);
});

test("Test 6: 70% is Diamond at 1325 (928) and 1370 with 3 extras (959)", () => {
  assert.equal(actualMaxObtainable(C1, 3), 1370);
  assert.equal(tierFor(C1, 928, 1325, false), "Diamond");
  assert.equal(tierFor(C1, 959, 1370, false), "Diamond");
  assert.equal(tierFor(C1, 927, 1325, false), "Gold");
});

test("Y1 low tiers: Bronze at 25%, Participation at 13.64%, none below", () => {
  assert.equal(tierFor(C1, 332, 1325, false), "Bronze");
  assert.equal(tierFor(C1, 181, 1325, false), "Participation");
  assert.equal(tierFor(C1, 100, 1325, false), null);
});

test("Test 7: Y2 shape: 4 roles, no Participation, 75/50/40/25, Diamond needs Special", () => {
  assert.equal(Y2.roles.length, 4);
  assert.ok(!Y2.tiers.some((t) => t.tier === "Participation"));
  assert.equal(tierFor(Y2, 615, 820, true), "Diamond");
  assert.equal(tierFor(Y2, 615, 820, false), "Gold");
  assert.equal(tierFor(Y2, 260, 820, false), "Gold");
  assert.equal(tierFor(Y2, 130, 820, false), "Bronze");
});
