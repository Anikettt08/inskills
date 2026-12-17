"use client";

import { computeScore, type ScoreInput } from "@/lib/scoring/engine";
import { getFramework } from "@/lib/scoring/frameworks";

export type DemoStudent = {
  id: string; name: string; consentL2: boolean; consentL3: boolean; consentL4: boolean;
  moduleProgress: number[];
};
export type DemoRole = { studentId: string; role: "SL"|"AF"|"SR"|"TL"|"LF"; sessionNo: number; rating: number };
export type DemoSession = {
  id: string; number: number; title: string; type: "Orientation"|"Regular"|"Extra";
  present: string[]; roles: DemoRole[]; notes: string; reflectionByStudent: Record<string,string>;
};
export type DemoState = { version: 1; frameworkId: string; students: DemoStudent[]; sessions: DemoSession[]; nextSession: number };

const KEY = "inskills-demo-v1";
export function initialDemo(): DemoState {
  return {
    version: 1, frameworkId: "C1_Dinesh_LF_attendance15", nextSession: 6,
    students: [
      {id:"s1",name:"Anika Das",consentL2:true,consentL3:true,consentL4:false,moduleProgress:[42,38,0]},
      {id:"s2",name:"Priya Sharma",consentL2:true,consentL3:true,consentL4:false,moduleProgress:[45,40,0]},
      {id:"s3",name:"Rahul Mehta",consentL2:false,consentL3:true,consentL4:false,moduleProgress:[35,32,0]},
      {id:"s4",name:"Meera Kapoor",consentL2:true,consentL3:true,consentL4:false,moduleProgress:[48,44,0]},
      {id:"s5",name:"Arjun Roy",consentL2:true,consentL3:true,consentL4:false,moduleProgress:[30,28,0]},
    ],
    sessions: [1,2,3,4,5].map((n) => ({
      id:`session-${n}`, number:n, title:`Class session ${n}`, type:"Regular",
      present: n===2 ? ["s1","s2","s4","s5"] : ["s1","s2","s3","s4","s5"],
      roles: n===1 ? [{studentId:"s1",role:"SL",sessionNo:1,rating:4.2}] :
        n===2 ? [{studentId:"s2",role:"AF",sessionNo:2,rating:4.0}] :
        n===3 ? [{studentId:"s4",role:"SR",sessionNo:3,rating:4.5}] :
        n===4 ? [{studentId:"s3",role:"TL",sessionNo:4,rating:3.8}] :
        [{studentId:"s5",role:"SL",sessionNo:5,rating:4.4}],
      notes:"", reflectionByStudent:{}
    })),
  };
}
export function readDemo(): DemoState {
  if (typeof window === "undefined") return initialDemo();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialDemo();
    const parsed = JSON.parse(raw) as DemoState;
    return parsed?.version === 1 ? parsed : initialDemo();
  } catch { return initialDemo(); }
}
export function writeDemo(state: DemoState) {
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(state));
}
export function scoreFor(state: DemoState, studentId: string) {
  const f = getFramework(state.frameworkId);
  const student = state.students.find(s => s.id === studentId);
  if (!student) return null;
  const presentSessions = state.sessions.filter(s => s.present.includes(studentId)).map(s => s.number);
  const roles = state.sessions.flatMap(s => s.roles.filter(r => r.studentId === studentId).map(r => ({role:r.role,sessionNo:r.sessionNo,rating:r.rating})));
  const extraSessions = state.sessions.filter(s => s.type === "Extra").length;
  const input: ScoreInput = {
    presentSessions, roles, moduleProgress: student.moduleProgress,
    extraSessions, project: null, discretionary: null, special: null, finalEntry: null
  };
  return computeScore(f, input);
}
