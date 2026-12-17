"use client";

import { useEffect, useMemo, useState } from "react";
import { Shell, Card } from "./Shell";
import "./Workflow.css";
import { FRAMEWORKS } from "@/lib/scoring/frameworks";
import { initialDemo, readDemo, writeDemo, scoreFor, type DemoState, type DemoSession } from "@/lib/demo";

type Mode = "facilitator"|"student"|"qr"|"leaderboard"|"record";
const inputStyle: React.CSSProperties = { width:"100%", padding:"11px 12px", borderRadius:10, border:"1px solid var(--line)", background:"var(--bg)", color:"inherit", font:"inherit" };
const buttonStyle: React.CSSProperties = { border:0, borderRadius:10, padding:"10px 15px", background:"#2e3a9a", color:"#fff", fontWeight:700, cursor:"pointer" };
const softButton: React.CSSProperties = { ...buttonStyle, background:"var(--card)", color:"var(--ink)", border:"1px solid var(--line)" };
const field: React.CSSProperties = { display:"grid", gap:6, marginBottom:12 };
const label: React.CSSProperties = { fontSize:12, fontWeight:800, color:"var(--mute)" };
const pill = (bg:string):React.CSSProperties => ({display:"inline-block",padding:"4px 9px",borderRadius:99,background:bg,fontSize:12,fontWeight:800});
const panel: React.CSSProperties = {display:"grid",gap:12};
const grid: React.CSSProperties = {display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12};
const line: React.CSSProperties = {display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,padding:"10px 0",borderBottom:"1px solid var(--line)"};

export default function Workflow({ mode }: {mode:Mode}) {
  const [data,setData] = useState<DemoState>(()=>initialDemo());
  const [ready,setReady] = useState(false);
  const [studentId,setStudentId] = useState("s1");
  const [role,setRole] = useState("SL");
  const [sessionType,setSessionType] = useState<"Orientation"|"Regular"|"Extra">("Regular");
  const [sessionTitle,setSessionTitle] = useState("Conflict Resolution Roleplay");
  const [absent,setAbsent] = useState<string[]>([]);
  const [holder,setHolder] = useState("s1");
  const [rate,setRate] = useState(5);
  const [reflection,setReflection] = useState("");
  const [note,setNote] = useState("");
  const [notice,setNotice] = useState("");

  useEffect(()=>{ const d=readDemo(); setData(d); setReady(true); },[]);
  useEffect(()=>{ if(ready) writeDemo(data); },[data,ready]);
  useEffect(()=>{ if(!ready) return; const onStorage=(e:StorageEvent)=>{if(e.key==="inskills-demo-v1") setData(readDemo());}; window.addEventListener("storage",onStorage); return ()=>window.removeEventListener("storage",onStorage); },[ready]);

  const framework = FRAMEWORKS[data.frameworkId] ?? FRAMEWORKS.C1_Dinesh_LF_attendance15;
  const latest = data.sessions[data.sessions.length-1];
  const selected = data.students.find(s=>s.id===studentId) ?? data.students[0];
  const ranking = useMemo(()=>data.students.map(s=>({student:s,score:scoreFor(data,s.id)!})).sort((a,b)=>b.score.grandTotal-a.score.grandTotal),[data]);
  const update = (fn:(d:DemoState)=>DemoState)=>setData(d=>fn(structuredClone(d)));
  const saveSession = () => {
    const number=data.nextSession;
    const present=data.students.filter(s=>!absent.includes(s.id)).map(s=>s.id);
    const roles:DemoSession["roles"] = sessionType==="Regular" ? [{studentId:holder,role:role as any,sessionNo:number,rating:4}] : [];
    update(d=>({...d,nextSession:number+1,sessions:[...d.sessions,{id:`session-${number}`,number,title:sessionTitle,type:sessionType,present,roles,notes:note,reflectionByStudent:{}}]}));
    setAbsent([]); setNotice(`Session ${number} saved. Scores and leaderboard recalculated.`);
  };
  const submitRating = () => {
    if(!latest) return;
    update(d=>({...d,sessions:d.sessions.map(s=>s.id!==latest.id?s:{...s,roles:s.roles.map(r=>r.studentId===holder?{...r,rating:Number(((r.rating+rate)/2).toFixed(2))}:r),reflectionByStudent:{...s.reflectionByStudent,[studentId]:reflection}})}));
    setNotice("Peer feedback submitted. The role-holder score has been updated.");
  };
  const reset = () => { if(confirm("Reset all local demo data?")) {setData(initialDemo());setNotice("Demo reset.");} };

  if(!ready) return <Shell title="Loading…" sub="Preparing the local prototype." />;
  const pageTitle = mode==="facilitator"?"Facilitator":mode==="qr"?"Student QR":mode==="leaderboard"?"Leaderboard":mode==="record"?"My Record":"Student";
  const sub = mode==="facilitator"?"Capture attendance, roles and session notes.":mode==="qr"?"Submit peer ratings and a short reflection.":mode==="leaderboard"?"Live ranking calculated from the scoring engine.":mode==="record"?"Every point, traced to its scoring rule.":"Student workspace.";
  return <Shell title={pageTitle} sub={sub}>
    <div className="wf">
    <div className="wf-hero"><div><span className="wf-eyebrow">INSKILLS · COURSE 01</span><h2>{mode==="facilitator" ? "Make every session count." : mode==="qr" ? "Your feedback builds better teams." : mode==="leaderboard" ? "Progress, recognised." : mode==="record" ? "Your growth, clearly measured." : "Your learning hub."}</h2><p>{mode==="facilitator" ? "Capture participation, recognise leadership and keep your cohort moving." : mode==="qr" ? "Share thoughtful, fair feedback for the people who stepped up." : mode==="leaderboard" ? "A transparent view of progress, contribution and consistency." : "A clear view of your points, participation and progress."}</p></div><div className="wf-hero-mark"><span>i</span><small>LEARN<br/>· LEAD<br/>· GROW</small></div></div>
    <div className="wf-stats"><div><span>STUDENTS</span><strong>{data.students.length}</strong><small>In this cohort</small></div><div><span>SESSIONS</span><strong>{data.sessions.length}</strong><small>Recorded so far</small></div><div><span>TOP SCORE</span><strong>{Math.max(0,...ranking.map(x=>x.score.grandTotal)).toFixed(0)}</strong><small>Points earned</small></div><div><span>FRAMEWORK</span><strong>{data.frameworkId.startsWith("C1") ? "C1" : "C2"}</strong><small>Active scoring</small></div></div>
    <div className="wf-nav">
      {([["/facilitator","Facilitator"],["/student","Student"],["/student-qr","Student QR"],["/leaderboard","Leaderboard"],["/my-record","My Record"]] as const).map(([href,t])=><a key={href} href={href} style={{...softButton,textDecoration:"none",padding:"8px 12px"}}>{t}</a>)}
      <button className="wf-reset" onClick={reset}>↻ Reset demo</button>
    </div>
    {notice && <p className="wf-notice" role="status">✓ &nbsp;{notice}</p>}

    {mode==="facilitator" && <>
      <Card title="1. Session setup">
        <div style={grid}>
          <label style={field}><span style={label}>Session type</span><select style={inputStyle} value={sessionType} onChange={e=>setSessionType(e.target.value as any)}><option>Orientation</option><option>Regular</option><option>Extra</option></select></label>
          <label style={field}><span style={label}>Session title</span><input style={inputStyle} value={sessionTitle} onChange={e=>setSessionTitle(e.target.value)} /></label>
          <label style={field}><span style={label}>Framework</span><input style={inputStyle} value={framework.name} readOnly /></label>
        </div>
      </Card>
      <Card title="2. Attendance — everyone starts present">
        <p style={{color:"var(--mute)",marginTop:0}}>Select only students who are absent.</p>
        <div style={grid}>{data.students.map(s=><label key={s.id} style={{...line,border:0,justifyContent:"flex-start"}}><input type="checkbox" checked={absent.includes(s.id)} onChange={e=>setAbsent(p=>e.target.checked?[...p,s.id]:p.filter(x=>x!==s.id))}/><span>{s.name}</span><span style={pill(absent.includes(s.id)?"#ffe5e5":"#e6f5e9")}>{absent.includes(s.id)?"Absent":"Present"}</span></label>)}</div>
      </Card>
      <Card title="3. Assign role (regular sessions)">
        <div style={grid}>
          <label style={field}><span style={label}>Role</span><select style={inputStyle} value={role} onChange={e=>setRole(e.target.value)}>{framework.roles.map(r=><option key={r.code} value={r.code}>{r.code} · multiplier {r.multiplier} · cap {r.cap}</option>)}</select></label>
          <label style={field}><span style={label}>Role holder</span><select style={inputStyle} value={holder} onChange={e=>setHolder(e.target.value)}>{data.students.filter(s=>!absent.includes(s.id)).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        </div>
        {(()=>{const rule=framework.roles.find(r=>r.code===role);const count=data.sessions.flatMap(s=>s.roles).filter(r=>r.studentId===holder&&r.role===role).length;return rule&&count>=rule.cap?<p style={{color:"#9b5b00"}}>⚠ Cap warning: this student has already scored {count}/{rule.cap} {role} roles. You may still save; extra assignments will not score.</p>:null})()}
      </Card>
      <Card title="4. Session notes">
        <label style={field}><span style={label}>Facilitator notes (up to 500 characters)</span><textarea style={{...inputStyle,minHeight:90}} maxLength={500} value={note} onChange={e=>setNote(e.target.value)} placeholder="Participation, presentation, willingness, creativity and standout growth…" /></label>
        <button style={buttonStyle} onClick={saveSession}>Save session & update scores</button>
      </Card>
    </>}

    {mode==="qr" && <>
      <Card title="Rate a role-holder">
        <p style={{color:"var(--mute)",marginTop:0}}>Demo QR workflow · latest session: {latest?.title ?? "No session yet"}.</p>
        <div style={grid}>
          <label style={field}><span style={label}>Your name</span><select style={inputStyle} value={studentId} onChange={e=>setStudentId(e.target.value)}>{data.students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label style={field}><span style={label}>Role-holder</span><select style={inputStyle} value={holder} onChange={e=>setHolder(e.target.value)}>{data.students.filter(s=>s.id!==studentId).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        </div>
        <label style={field}><span style={label}>Rating · {rate}/5</span><input type="range" min="1" max="5" step=".5" value={rate} onChange={e=>setRate(Number(e.target.value))}/></label>
        <div style={{fontSize:28,color:"#e5ad00",letterSpacing:3}}>{"★".repeat(Math.round(rate))}{"☆".repeat(5-Math.round(rate))}</div>
        <label style={field}><span style={label}>One-line reflection</span><textarea style={{...inputStyle,minHeight:75}} maxLength={300} value={reflection} onChange={e=>setReflection(e.target.value)} placeholder="What did this person do well?" /></label>
        <button style={buttonStyle} onClick={submitRating} disabled={!latest || studentId===holder}>Submit peer feedback</button>
      </Card>
      <Card title="Current session role-holders">{(latest?.roles??[]).map((r,i)=><div style={line} key={i}><span>{data.students.find(s=>s.id===r.studentId)?.name} · {r.role}</span><b>{r.rating.toFixed(1)}/5</b></div>)}</Card>
    </>}

    {mode==="leaderboard" && <>
      <Card title="Batch ranking">
        <p style={{color:"var(--mute)",marginTop:0}}>Course 1 · {data.sessions.length} sessions recorded · totals computed by lib/scoring/engine.ts.</p>
        {ranking.map(({student,score},i)=><div key={student.id} style={line}>
          <b style={{width:28}}>#{i+1}</b><div style={{flex:1}}><b>{student.consentL2?student.name:"Anonymous"}</b><div style={{fontSize:12,color:"var(--mute)"}}>{score.percentage.toFixed(1)}% · {score.tier??"Unranked"}</div></div>
          <b>{score.grandTotal.toFixed(1)} pts</b><span style={pill("#fff1b8")}>{score.tier??"—"}</span>
        </div>)}
      </Card>
      <Card title="Score pots">
        {selected && Object.entries(scoreFor(data,studentId)?.pots??{}).map(([k,v])=><div key={k} style={line}><span style={{textTransform:"capitalize"}}>{k}</span><b>{v.toFixed(1)} pts</b></div>)}
        <label style={field}><span style={label}>Preview student pots</span><select style={inputStyle} value={studentId} onChange={e=>setStudentId(e.target.value)}>{data.students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      </Card>
    </>}

    {(mode==="record"||mode==="student") && <>
      <Card title="Your record">
        <label style={field}><span style={label}>Student</span><select style={inputStyle} value={studentId} onChange={e=>setStudentId(e.target.value)}>{data.students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        {(()=>{const score=scoreFor(data,studentId)!;return <div style={grid}><div><small style={{color:"var(--mute)"}}>Total points</small><h2 style={{margin:"4px 0"}}>{score.grandTotal.toFixed(1)}</h2></div><div><small style={{color:"var(--mute)"}}>Percentage</small><h2 style={{margin:"4px 0"}}>{score.percentage.toFixed(1)}%</h2></div><div><small style={{color:"var(--mute)"}}>Tier</small><h2 style={{margin:"4px 0"}}>{score.tier??"—"}</h2></div></div>})()}
      </Card>
      <Card title="Point-by-point breakdown">
        {scoreFor(data,studentId)?.lines.map((l,i)=><div key={`${l.rule_code}-${i}`} style={line}><div><code style={{fontSize:12}}>{l.rule_code}</code><div style={{fontSize:13,color:"var(--mute)"}}>{l.reason_text}</div></div><b>+{l.points.toFixed(1)}</b></div>)}
      </Card>
      <Card title="Attendance & reflections">
        {data.sessions.map(s=><div key={s.id} style={line}><span>Session {s.number} · {s.title}</span><span style={pill(s.present.includes(studentId)?"#e6f5e9":"#ffe5e5")}>{s.present.includes(studentId)?"Present":"Absent"}</span></div>)}
      </Card>
      <Card title="Privacy & consent preferences">
        {([["consentL2","L2 · Public leaderboard"],["consentL3","L3 · Peer rating"],["consentL4","L4 · Insights"]] as const).map(([key,title])=><label key={key} style={line}><span>{title}</span><input type="checkbox" checked={!!selected[key]} onChange={e=>update(d=>({...d,students:d.students.map(s=>s.id===studentId?{...s,[key]:e.target.checked}:s)}))}/></label>)}
        <p style={{fontSize:12,color:"var(--mute)"}}>Prototype only: these preferences are stored in this browser and are not a production consent/audit system.</p>
      </Card>
    </>}
    </div>
  </Shell>;
}
