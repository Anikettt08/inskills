
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { TLink } from "./components/Transition";

const MAX = 1325;
const ROW = 54;

const css = (o: Record<string, string | number>) =>
  o as React.CSSProperties;

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const tierOf = (p: number) => {
  const x = (p / MAX) * 100;
  return x >= 70
    ? "Diamond"
    : x >= 60
      ? "Gold"
      : x >= 50
        ? "Silver"
        : "Bronze";
};

function useCountUp(target: number, ms = 800) {
  const [v, setV] = useState(0);
  const cur = useRef(0);

  useEffect(() => {
    if (reduced()) {
      cur.current = target;
      setV(target);
      return;
    }

    const from = cur.current;
    const t0 = performance.now();
    let raf = 0;

    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);

      cur.current = Math.round(
        from + (target - from) * (1 - Math.pow(1 - k, 3))
      );

      setV(cur.current);

      if (k < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);

  return v;
}

const Num = ({ value }: { value: number }) => (
  <span className="num">{useCountUp(value)}</span>
);

type Entry = {
  name: string;
  pts: number;
};

const START: Entry[] = [
  { name: "Anika D.", pts: 951 },
  { name: "Priya S.", pts: 804 },
  { name: "Anonymous", pts: 772 },
  { name: "Rahul M.", pts: 701 },
];

function Board() {
  const [rows, setRows] = useState(START);
  const [hot, setHot] = useState("");

  useEffect(() => {
    if (reduced()) return;

    const id = setInterval(() => {
      const i = Math.floor(Math.random() * START.length);
      const add = 15 + Math.floor(Math.random() * 31);

      setRows((p) => {
        const n = p.map((r, k) =>
          k === i ? { ...r, pts: r.pts + add } : r
        );

        return n.some((r) => r.pts > 1250) ? START : n;
      });

      setHot(START[i].name);

      const timeout = setTimeout(() => setHot(""), 900);
      return () => clearTimeout(timeout);
    }, 2200);

    return () => clearInterval(id);
  }, []);

  const order = [...rows]
    .sort((a, b) => b.pts - a.pts)
    .map((r) => r.name);

  return (
    <div className="card board">
      <div className="card-h">
        <b>Batch leaderboard</b>
        <span className="live">Live</span>
      </div>

      <div className="list" style={{ height: ROW * rows.length }}>
        {rows.map((r) => {
          const rank = order.indexOf(r.name);
          const t = tierOf(r.pts);

          return (
            <div
              key={r.name}
              className={`lrow ${hot === r.name ? "hot" : ""}`}
              style={{
                height: ROW,
                transform: `translateY(${rank * ROW}px)`,
              }}
            >
              <span className="rank">{rank + 1}</span>

              <div className="who">
                <b className={r.name === "Anonymous" ? "anon" : ""}>
                  {r.name}
                </b>

                <div className="bar">
                  <i
                    style={{
                      width: `${Math.min(
                        100,
                        (r.pts / MAX) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <Num value={r.pts} />
              <span className={`tier ${t}`}>{t}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Home() {
  const stage = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  const [on, setOn] = useState([true, true, false]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.2 }
    );

    document.querySelectorAll(".reveal").forEach((el) => {
      io.observe(el);
    });

    const onScroll = () => {
      setStuck(window.scrollY > 24);

      const h = document.documentElement;

      h.style.setProperty(
        "--p",
        String(
          h.scrollTop /
            Math.max(1, h.scrollHeight - h.clientHeight)
        )
      );
    };

    onScroll();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const parallax = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stage.current;
    if (!el) return;

    const b = el.getBoundingClientRect();

    el.style.setProperty(
      "--px",
      String(((e.clientX - b.left) / b.width - 0.5) * 2)
    );

    el.style.setProperty(
      "--py",
      String(((e.clientY - b.top) / b.height - 0.5) * 2)
    );
  };

  return (
    <main className="landing">
      <div className="progress" />

      <div className="bgfx" aria-hidden="true">
        <span className="orb o1" />
        <span className="orb o2" />
      </div>

      {/* NAVIGATION */}
      <header className={`nav ${stuck ? "stuck" : ""}`}>
        <TLink href="/" className="logo-link">
          <Image
            src="/inspiria-logo-light.png"
            alt="Inspiria Knowledge Campus"
            width={676}
            height={586}
            loading="eager"
            className="logo"
          />
        </TLink>

        <nav className="links">
          <a href="#features">Features</a>
          <a href="#portals">Portals</a>
          <TLink href="/leaderboard">Leaderboard</TLink>
          <TLink href="/my-record">My Record</TLink>
          <a href="#privacy">Privacy</a>
        </nav>

        <div className="nav-cta">
          <TLink
            href="/login/student"
            className="btn ghost sm"
          >
            Student
          </TLink>

          <TLink
            href="/facilitator"
            className="btn solid sm"
          >
            Facilitator
          </TLink>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">inSkills Leaderboard</p>

          <h1>
            <span className="mask">
              <span style={css({ "--d": "0.1s" })}>
                Every point,
              </span>
            </span>

            <span className="mask">
              <span style={css({ "--d": "0.25s" })}>
                <mark>explained.</mark>
              </span>
            </span>
          </h1>

          <p className="lead">
            Attendance, leadership roles and peer ratings are
            scored automatically after every class, so nobody
            types a score off paper again.
          </p>

          <div className="actions">
            <TLink
              href="/login/student"
              className="btn solid"
            >
              Student login <span className="arr">→</span>
            </TLink>

            <TLink
              href="/facilitator"
              className="btn ghost"
            >
              Facilitator portal
              <span className="arr">→</span>
            </TLink>
          </div>
        </div>

        {/* ANIMATED LEADERBOARD VISUAL */}
        <div
          className="stage"
          ref={stage}
          onMouseMove={parallax}
        >
          <div
            className="layer l1"
            style={css({ "--d": 10 })}
          >
            <Board />
          </div>

          <div
            className="layer l2"
            style={css({ "--d": 26 })}
          >
            <div className="card receipt">
              <div className="card-h">
                <b>My record</b>
              </div>

              {[
                ["C1.attendance.S07", "+15"],
                ["C1.SL.S03", "+45"],
                ["C1.module2.progress", "+42"],
              ].map(([c, p], i) => (
                <div
                  className="rl"
                  key={c}
                  style={css({ "--k": i })}
                >
                  <code>{c}</code>
                  <b>{p}</b>
                </div>
              ))}
            </div>
          </div>

          <div
            className="layer l3"
            style={css({ "--d": 42 })}
          >
            <div className="card ring">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="trk"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="arc"
                />
              </svg>

              <div>
                <b>60.7%</b>
                <span>Gold</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="ticker" aria-hidden="true">
        <div className="track">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k}>
              Learn ✦ Do ✦ Reflect ✦ Get feedback ✦ Grow ✦&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* PLATFORM PORTALS */}
      <section
        className="section reveal"
        id="portals"
      >
        <p className="eyebrow">ACCESS YOUR WORKSPACE</p>

        <h2 className="title">
          Explore the <mark>inSkills</mark> platform
        </h2>

        <p className="lead">
          Everything you need to manage sessions, track
          performance and monitor your learning journey.
        </p>

        <div className="portal-grid">
          <TLink
            href="/facilitator"
            className="portal-card portal-blue"
          >
            <span className="portal-no">
              01 / FACILITATOR
            </span>

            <h3>Facilitator Portal</h3>

            <p>
              Manage attendance, sessions, leadership roles
              and student feedback.
            </p>

            <span className="portal-arrow">↗</span>
          </TLink>

          <TLink
            href="/student"
            className="portal-card portal-yellow"
          >
            <span className="portal-no">
              02 / STUDENT
            </span>

            <h3>Student Portal</h3>

            <p>
              Access your student workspace and monitor
              your learning progress.
            </p>

            <span className="portal-arrow">↗</span>
          </TLink>

          <TLink
            href="/leaderboard"
            className="portal-card portal-dark"
          >
            <span className="portal-no">
              03 / PERFORMANCE
            </span>

            <h3>Leaderboard</h3>

            <p>
              Explore batch rankings, student points,
              performance and achievement tiers.
            </p>

            <span className="portal-arrow">↗</span>
          </TLink>

          <TLink
            href="/my-record"
            className="portal-card portal-yellow"
          >
            <span className="portal-no">
              04 / PERSONAL
            </span>

            <h3>My Record</h3>

            <p>
              View your attendance, individual scores
              and learning progress.
            </p>

            <span className="portal-arrow">↗</span>
          </TLink>

          <TLink
            href="/student-qr"
            className="portal-card portal-blue"
          >
            <span className="portal-no">
              05 / FEEDBACK
            </span>

            <h3>QR Feedback</h3>

            <p>
              Submit peer ratings and reflections after
              your classroom sessions.
            </p>

            <span className="portal-arrow">↗</span>
          </TLink>
        </div>
      </section>

      {/* FEATURES */}
      <section
        className="section reveal"
        id="features"
      >
        <h2 className="title">
          Built for the classroom rhythm
        </h2>

        <div className="bento">
          <article className="tile t1">
            <h3>Tap only the absentees</h3>

            <p>
              Everyone starts as present. Under 10 taps
              for a whole roster.
            </p>

            <div className="mini">
              {["Priya S.", "Rahul M.", "Meera K."].map(
                (n, i) => (
                  <div
                    className={`pr ${i === 1 ? "flip" : ""}`}
                    key={n}
                  >
                    <i />
                    {n}
                    <em>
                      {i === 1 ? "Absent" : "Present"}
                    </em>
                  </div>
                )
              )}
            </div>
          </article>

          <article className="tile t2">
            <h3>Rate in 90 seconds</h3>

            <p>
              Scan the QR, pick your name, tap the stars.
            </p>

            <div className="stars">
              {[0, 1, 2, 3, 4].map((k) => (
                <span
                  key={k}
                  style={css({ "--k": k })}
                >
                  ★
                </span>
              ))}
            </div>
          </article>

          <article className="tile t3">
            <h3>Tiers stay fair</h3>

            <p>
              Tiers use a percentage, so extra sessions
              never move the goalposts. 70% is Diamond
              in both courses.
            </p>

            <div className="fair">
              <div>
                <small>15 sessions · 928 of 1,325</small>
                <div className="bar">
                  <i />
                </div>
              </div>

              <div>
                <small>18 sessions · 959 of 1,370</small>
                <div className="bar">
                  <i />
                </div>
              </div>
            </div>
          </article>

          {/* PRIVACY SETTINGS */}
          <article
            className="tile t4"
            id="privacy"
          >
            <h3>Your data, your choice</h3>

            <p>
              Change these any time in My Record.
            </p>

            <div className="sws">
              {[
                "Capture (required)",
                "Public leaderboard",
                "Peer rating",
              ].map((l, i) => (
                <div className="sr" key={l}>
                  <span>{l}</span>

                  <button
                    role="switch"
                    aria-checked={on[i]}
                    aria-label={l}
                    disabled={i === 0}
                    className={`sw ${on[i] ? "on" : ""}`}
                    onClick={() =>
                      setOn((p) =>
                        p.map((v, k) =>
                          k === i ? !v : v
                        )
                      )
                    }
                  >
                    <i />
                  </button>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="section reveal cta">
        <h2 className="title">
          Ready to get started?
        </h2>

        <div className="paths">
          <TLink
            href="/login/student"
            className="path blue"
          >
            <small>For students</small>
            <b>Student login</b>
            <span className="arr">→</span>
          </TLink>

          <TLink
            href="/facilitator"
            className="path yellow"
          >
            <small>For facilitators</small>
            <b>Facilitator portal</b>
            <span className="arr">→</span>
          </TLink>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="foot">
        inSkills Leaderboard · Inspiria Knowledge Campus
      </footer>
    </main>
  );
}
