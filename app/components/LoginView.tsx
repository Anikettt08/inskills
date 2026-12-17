
"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { TLink } from "./Transition";

type Role = "student" | "admin";

const COPY = {
  student: {
    title: "Student login",
    head: "Welcome back.",
    sub: "Sign in to see exactly how every point was earned.",
    hint: "Use your registered Inspiria student email.",
    ph: "firstname.l.1926@inspiria.edu.in",
    feed: [
      ["Attendance, session 7", "+15"],
      ["Session Leader, rated 4.5", "+45"],
      ["Module 2 progress", "+42"],
    ],
    trust: [
      "Only @inspiria.edu.in accounts can sign in",
      "You choose what is shared, and can change it any time",
      "Your password is securely verified by Supabase",
    ],
    other: {
      href: "/login/admin",
      text: "Are you an admin?",
      cta: "Admin login",
    },
  },
  admin: {
    title: "Admin login",
    head: "Admin console.",
    sub: "Manage scoring rules, consent logs and open items.",
    hint: "Use the Inspiria account that was given admin access.",
    ph: "name@inspiria.edu.in",
    feed: [
      ["Consent verified", "L1 logged"],
      ["Framework locked", "no edits"],
      ["Course closed", "ratings purged"],
    ],
    trust: [
      "Only @inspiria.edu.in accounts can sign in",
      "What you can see depends on your role",
      "Every consent change is recorded",
    ],
    other: {
      href: "/login/student",
      text: "Are you a student?",
      cta: "Student login",
    },
  },
} as const;

export function LoginView({ role }: { role: Role }) {
  const c = COPY[role];
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "error" | "success" | ""
  >("");

  const validEmail =
    /^[^\s@]+@inspiria\.edu\.in$/i.test(email.trim());

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    setMessage("");
    setMessageType("");

    if (!validEmail) {
      setMessage("Please use your @inspiria.edu.in email address.");
      setMessageType("error");
      return;
    }

    if (!password.trim()) {
      setMessage("Please enter your password.");
      setMessageType("error");
      return;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      setMessage("Supabase configuration is missing. Please contact the administrator.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const supabase = createBrowserClient(
        supabaseUrl,
        supabaseKey
      );

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (error) {
        throw error;
      }

      if (!data.user) {
        throw new Error("Unable to verify your account.");
      }

      // Admin accounts must have a trusted admin role
      // assigned through Supabase app_metadata.
      if (
        role === "admin" &&
        data.user.app_metadata?.role !== "admin"
      ) {
        await supabase.auth.signOut();
        throw new Error("This account does not have administrator access.");
      }

      setMessage("Login successful. Redirecting...");
      setMessageType("success");

      router.replace(
        role === "student" ? "/student" : "/admin"
      );

      router.refresh();
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setMessage(
        errorMessage === "Invalid login credentials"
          ? "Incorrect email or password. Please try again."
          : errorMessage
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`login ${role}`}>
      <aside className="panel">
        <span className="orb p1" />
        <span className="orb p2" />

        <TLink href="/" className="back">
          &larr; Back to home
        </TLink>

        <div className="badge">
          <Image
            src="/inspiria-logo-light.png"
            alt="Inspiria Knowledge Campus"
            width={676}
            height={586}
            loading="eager"
          />
        </div>

        <div className="spacer" />

        <div>
          <h2>{c.head}</h2>
          <p className="psub">{c.sub}</p>
        </div>

        <div className="feed" aria-hidden="true">
          {c.feed.map(([t, p], i) => (
            <div
              className="pc"
              key={t}
              style={{ ["--k" as string]: i }}
            >
              <span>{t}</span>
              <b>{p}</b>
            </div>
          ))}
        </div>
      </aside>

      <section className="formside">
        <form
          className="fcard"
          onSubmit={submit}
          noValidate
        >
          <h1>{c.title}</h1>
          <p className="sub">
            Sign in using your registered email and password.
          </p>

          <label htmlFor="email">Inspiria email</label>

          <div className={`field ${validEmail ? "ok" : ""}`}>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder={c.ph}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setMessage("");
                setMessageType("");
              }}
              required
            />

            <span className="tick" aria-hidden="true">
              &#10003;
            </span>
          </div>

          <label htmlFor="password">Password</label>

          <div className="field">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setMessage("");
                setMessageType("");
              }}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              style={{
                border: 0,
                background: "transparent",
                cursor: "pointer",
                padding: "0 10px",
              }}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <p className="hint">{c.hint}</p>

          <button
            className="gbtn"
            type="submit"
            disabled={loading}
            aria-busy={loading}
>
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <div aria-live="polite">
            {message && (
              <p
                className="note"
                style={{
                  color:
                    messageType === "error"
                      ? "#dc2626"
                      : "#15803d",
                }}
              >
                {message}
              </p>
            )}
          </div>

          <ul className="trust">
            {c.trust.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          <p className="switch">
            {c.other.text}
            <TLink href={c.other.href}>
              {c.other.cta}
            </TLink>
          </p>
        </form>
      </section>
    </main>
  );
}
