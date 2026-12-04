"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TLink } from "./Transition";

type Mode = "login" | "register" | "verify" | "forgot" | "reset";

export function StudentAuthView() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const normalizedEmail = email.trim().toLowerCase();
  const validEmail = /^[^\s@]+@inspiria\.edu\.in$/.test(normalizedEmail);
  const validPassword = password.length >= 8;

  function changeMode(next: Mode) {
    setMode(next);
    setMessage("");
    setError("");
    setPassword("");
    setConfirmPassword("");
    setOtp("");
  }

  function showError(text: string) {
    setError(text);
    setMessage("");
  }

  function showMessage(text: string) {
    setMessage(text);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setMessage("");

    if (!validEmail) {
      showError("Please enter your authorized @inspiria.edu.in email address.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "register") {
        if (!validPassword) {
          showError("Your password must contain at least 8 characters.");
          return;
        }

        if (password !== confirmPassword) {
          showError("Your passwords do not match.");
          return;
        }

        const { error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
        });

        if (signUpError) throw signUpError;

        setMode("verify");
        showMessage("A verification code has been sent to your email. Enter the six-digit code to activate your account.");
        return;
      }

      if (mode === "verify") {
        if (!/^\d{6}$/.test(otp.trim())) {
          showError("Please enter the six-digit verification code.");
          return;
        }

        const { error: verifyError } = await supabase.auth.verifyOtp({
          email: normalizedEmail,
          token: otp.trim(),
          type: "signup",
        });

        if (verifyError) throw verifyError;

        setMode("login");
        setOtp("");
        setPassword("");
        showMessage("Your email has been verified. You can now sign in using your email and password.");
        return;
      }

      if (mode === "login") {
        if (!password) {
          showError("Please enter your password.");
          return;
        }

        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (loginError) throw loginError;

        const { data: role, error: roleError } = await supabase.rpc("my_role");

        if (roleError || role !== "student") {
          await supabase.auth.signOut();
          showError("This account is not authorized for the student portal.");
          return;
        }

        router.replace("/student/dashboard");
        router.refresh();
        return;
      }

      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          normalizedEmail
        );

        if (resetError) throw resetError;

        setMode("reset");
        showMessage("If this account is registered, a password recovery code has been sent to its email address.");
        return;
      }

      if (mode === "reset") {
        if (!/^\d{6}$/.test(otp.trim())) {
          showError("Please enter the six-digit recovery code.");
          return;
        }

        if (!validPassword) {
          showError("Your new password must contain at least 8 characters.");
          return;
        }

        if (password !== confirmPassword) {
          showError("Your passwords do not match.");
          return;
        }

        const { error: verifyError } = await supabase.auth.verifyOtp({
          email: normalizedEmail,
          token: otp.trim(),
          type: "recovery",
        });

        if (verifyError) throw verifyError;

        const { error: updateError } = await supabase.auth.updateUser({
          password,
        });

        if (updateError) throw updateError;

        await supabase.auth.signOut();

        setMode("login");
        setOtp("");
        setPassword("");
        setConfirmPassword("");
        showMessage("Your password has been changed successfully. Please sign in with your new password.");
      }
    } catch (err) {
      const text = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      showError(text);
    } finally {
      setLoading(false);
    }
  }

  const titles: Record<Mode, string> = {
    login: "Student login",
    register: "Create your account",
    verify: "Verify your email",
    forgot: "Reset your password",
    reset: "Choose a new password",
  };

  const headings: Record<Mode, string> = {
    login: "Welcome back.",
    register: "Your journey starts here.",
    verify: "One last step.",
    forgot: "Forgot your password?",
    reset: "Secure your account.",
  };

  const descriptions: Record<Mode, string> = {
    login: "Sign in to see exactly how every point was earned.",
    register: "Register with your authorized Inspiria student email.",
    verify: "Check your inbox for your six-digit verification code.",
    forgot: "We'll send a recovery code to your registered email.",
    reset: "Verify your recovery code and choose a new password.",
  };

  return (
    <main className="login student">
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
          <h2>{headings[mode]}</h2>
          <p className="psub">{descriptions[mode]}</p>
        </div>

        <div className="feed" aria-hidden="true">
          <div className="pc"><span>Attendance, session 7</span><b>+15</b></div>
          <div className="pc"><span>Session Leader, rated 4.5</span><b>+45</b></div>
          <div className="pc"><span>Module 2 progress</span><b>+42</b></div>
        </div>
      </aside>

      <section className="formside">
        <form className="fcard" onSubmit={handleSubmit} noValidate>
          <h1>{titles[mode]}</h1>

          <p className="sub">
            {mode === "login"
              ? "Sign in using your Inspiria email and password."
              : mode === "register"
                ? "Your account must be authorized by the institution."
                : mode === "verify"
                  ? "Enter the code sent to your email address."
                  : mode === "forgot"
                    ? "Enter your registered Inspiria email."
                    : "Enter your recovery code and new password."}
          </p>

          <label htmlFor="student-email">Inspiria email</label>
          <div className={`field ${validEmail ? "ok" : email.includes("@") ? "bad" : ""}`}>
            <input
              id="student-email"
              type="email"
              autoComplete="email"
              placeholder="firstname.l.1926@inspiria.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={mode === "verify" || mode === "reset"}
              aria-invalid={email.length > 0 && !validEmail}
            />
            <span className="tick" aria-hidden="true">&#10003;</span>
          </div>

          {mode !== "verify" && mode !== "reset" && (
            <p className="hint">
              {validEmail
                ? "Inspiria email format looks good."
                : "Use your authorized @inspiria.edu.in email address."}
            </p>
          )}

          {(mode === "verify" || mode === "reset") && (
            <>
              <label htmlFor="student-otp">Six-digit verification code</label>
              <div className="field">
                <input
                  id="student-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  required
                />
              </div>
            </>
          )}

          {mode !== "forgot" && mode !== "verify" && (
            <>
              <label htmlFor="student-password">
                {mode === "reset" ? "New password" : "Password"}
              </label>
              <div className="field">
                <input
                  id="student-password"
                  type="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder={mode === "login" ? "Enter your password" : "At least 8 characters"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {(mode === "register" || mode === "reset") && (
            <>
              <label htmlFor="student-confirm-password">Confirm password</label>
              <div className="field">
                <input
                  id="student-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {mode === "login" && (
            <p className="switch">
              <button type="button" className="auth-link" onClick={() => changeMode("forgot")}>
                Forgot password?
              </button>
            </p>
          )}

          <button className="gbtn" type="submit" disabled={loading || !validEmail}>
            {loading ? <span className="spin" aria-hidden="true" /> : null}
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : mode === "register"
                  ? "Create account"
                  : mode === "verify"
                    ? "Verify email"
                    : mode === "forgot"
                      ? "Send recovery code"
                      : "Change password"}
          </button>

          <div aria-live="polite">
            {message && <p className="note" role="status">{message}</p>}
            {error && <p className="note" role="alert">{error}</p>}
          </div>

          {mode === "login" && (
            <ul className="trust">
              <li>Only authorized @inspiria.edu.in student accounts can register</li>
              <li>Your password is securely managed by Supabase Auth</li>
              <li>You control your consent and sharing preferences</li>
            </ul>
          )}

          {mode === "login" && (
            <p className="switch">
              New student?
              <button type="button" className="auth-link" onClick={() => changeMode("register")}>
                Register
              </button>
            </p>
          )}

          {mode !== "login" && (
            <p className="switch">
              <button
                type="button"
                className="auth-link"
                onClick={() => changeMode("login")}
              >
                &larr; Back to student login
              </button>
            </p>
          )}
        </form>
      </section>
    </main>
  );
}