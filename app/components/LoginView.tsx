"use client";

import Image from "next/image";
import { useState } from "react";
import { TLink } from "./Transition";

type Role = "student" | "admin";

const COPY = {
  student: {
    title: "Student login",
    head: "Welcome back.",
    sub: "Sign in to see exactly how every point was earned.",
    hint: "Student emails look like firstname.l.1926@inspiria.edu.in",
    ph: "firstname.l.1926@inspiria.edu.in",
    feed: [["Attendance, session 7", "+15"], ["Session Leader, rated 4.5", "+45"], ["Module 2 progress", "+42"]],
    trust: ["Only @inspiria.edu.in accounts can sign in", "You choose what is shared, and can change it any time", "We never see your Google password"],
    other: { href: "/login/admin", text: "Are you an admin?", cta: "Admin login" },
  },
  admin: {
    title: "Admin login",
    head: "Admin console.",
    sub: "Manage scoring rules, consent logs and open items.",
    hint: "Use the Inspiria account that was given admin access.",
    ph: "name@inspiria.edu.in",
    feed: [["Consent verified", "L1 logged"], ["Framework locked", "no edits"], ["Course closed", "ratings purged"]],
    trust: ["Only @inspiria.edu.in accounts can sign in", "What you can see depends on your role", "Every consent change is recorded"],
    other: { href: "/login/student", text: "Are you a student?", cta: "Student login" },
  },
} as const;

export function LoginView({ role }: { role: Role }) {
  const c = COPY[role];
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "info">("idle");
  const v = email.trim();
  const valid = /^[^\s@]+@inspiria\.edu\.in$/i.test(v);
  const bad = v.includes("@") && !valid && /@.+\..+/.test(v);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || state === "loading") return;
    setState("loading");
    setTimeout(() => setState("info"), 1200); // placeholder until Google sign-in is connected
  };

  return (
    <main className={`login ${role}`}>
      <aside className="panel">
        <span className="orb p1" />
        <span className="orb p2" />
        <TLink href="/" className="back">&larr; Back to home</TLink>
        <div className="badge"><Image src="/inspiria-logo-light.png" alt="Inspiria Knowledge Campus" width={676} height={586} loading="eager" /></div>
        <div className="spacer" />
        <div>
          <h2>{c.head}</h2>
          <p className="psub">{c.sub}</p>
        </div>
        <div className="feed" aria-hidden="true">
          {c.feed.map(([t, p], i) => (
            <div className="pc" key={t} style={{ ["--k" as string]: i }}><span>{t}</span><b>{p}</b></div>
          ))}
        </div>
      </aside>

      <section className="formside">
        <form className="fcard" onSubmit={submit} noValidate>
          <h1>{c.title}</h1>
          <p className="sub">Use your Inspiria Google account.</p>

          <label htmlFor="email">Inspiria email</label>
          <div className={`field ${valid ? "ok" : bad ? "bad" : ""}`}>
            <input id="email" type="email" autoComplete="email" placeholder={c.ph} value={email}
              onChange={(e) => { setEmail(e.target.value); setState("idle"); }} aria-invalid={bad} aria-describedby="hint" />
            <span className="tick" aria-hidden="true">&#10003;</span>
          </div>
          <p id="hint" className={`hint ${bad ? "bad" : ""}`}>{bad ? "Please use your @inspiria.edu.in address." : valid ? "Looks good. Continue with Google." : c.hint}</p>

          <button className="gbtn" type="submit" disabled={!valid || state === "loading"}>
            {state === "loading" ? <span className="spin" aria-hidden="true" /> : (
              <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.1 5.5c4.2-3.9 7.2-9.6 7.2-16.9z" />
                <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
                <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.1-5.5c-2 1.4-4.6 2.2-8.8 2.2-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
              </svg>
            )}
            {state === "loading" ? "Connecting..." : "Continue with Google"}
          </button>

          <div aria-live="polite">
            {state === "info" && <p className="note">Google sign-in isn&rsquo;t connected yet. We&rsquo;ll switch it on in the next step, when the database is set up.</p>}
          </div>

          <ul className="trust">{c.trust.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="switch">{c.other.text}<TLink href={c.other.href}>{c.other.cta}</TLink></p>
        </form>
      </section>
    </main>
  );
}