import { TLink } from "./Transition";

const portals = [
  {
    href: "/facilitator",
    number: "01",
    title: "Facilitator Portal",
    description: "Manage sessions, attendance, leadership roles and peer-rating QR codes.",
    tag: "SESSION MANAGEMENT",
    tone: "blue",
  },
  {
    href: "/student",
    number: "02",
    title: "Student Portal",
    description: "View your progress, participation and course activity.",
    tag: "STUDENT WORKSPACE",
    tone: "yellow",
  },
  {
    href: "/student-qr",
    number: "03",
    title: "QR Feedback",
    description: "Submit peer ratings and session reflections after class.",
    tag: "QUICK FEEDBACK",
    tone: "dark",
  },
  {
    href: "/leaderboard",
    number: "04",
    title: "Leaderboard",
    description: "Explore batch rankings, points, tiers and score breakdowns.",
    tag: "LIVE RANKINGS",
    tone: "blue",
  },
  {
    href: "/my-record",
    number: "05",
    title: "My Record",
    description: "Track attendance, earned points, reflections and privacy choices.",
    tag: "PERSONAL PROGRESS",
    tone: "yellow",
  },
  {
    href: "/login/admin",
    number: "06",
    title: "Admin Portal",
    description: "Access administration and programme management tools.",
    tag: "ADMINISTRATION",
    tone: "dark",
  },
];

export function PortalAccess() {
  return (
    <section className="portal-access reveal" id="portals">
      <div className="portal-heading">
        <p className="eyebrow">Choose your workspace</p>
        <h2 className="title">One platform. <mark>Every role.</mark></h2>
        <p className="portal-intro">
          Jump straight into the workspace you need. Each portal is designed
          around your role in the inSkills programme.
        </p>
      </div>

      <div className="portal-grid">
        {portals.map((portal) => (
          <TLink
            href={portal.href}
            className={`portal-card portal-${portal.tone}`}
            key={portal.number}
          >
            <div className="portal-top">
              <span className="portal-number">{portal.number}</span>
              <span className="portal-tag">{portal.tag}</span>
            </div>
            <div className="portal-bottom">
              <div>
                <h3>{portal.title}</h3>
                <p>{portal.description}</p>
              </div>
              <span className="portal-arrow" aria-hidden="true">↗</span>
            </div>
          </TLink>
        ))}
      </div>

      <style>{`
        .portal-access {
          padding: clamp(64px, 9vw, 112px) max(24px, calc((100vw - 1180px) / 2));
          position: relative;
        }
        .portal-heading { max-width: 680px; margin-bottom: 34px; }
        .portal-heading .title { margin: 10px 0 14px; }
        .portal-intro { color: var(--mute, #777b91); line-height: 1.75; max-width: 570px; }
        .portal-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }
        .portal-card {
          min-height: 218px;
          padding: 23px;
          border-radius: 22px;
          border: 1px solid rgba(18,22,63,.12);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          color: inherit;
          text-decoration: none;
          overflow: hidden;
          position: relative;
          transition: transform .28s ease, box-shadow .28s ease, border-color .28s ease;
        }
        .portal-card:hover {
          transform: translateY(-7px);
          box-shadow: 0 22px 55px rgba(18,22,63,.13);
          border-color: rgba(46,58,154,.35);
        }
        .portal-blue { background: #eef0ff; }
        .portal-yellow { background: #fff8d9; }
        .portal-dark { background: #171b45; color: #fff; border-color: #171b45; }
        .portal-top, .portal-bottom { display: flex; justify-content: space-between; gap: 14px; }
        .portal-number { font: 700 13px var(--font-body, sans-serif); opacity: .65; }
        .portal-tag {
          font: 700 9px var(--font-body, sans-serif);
          letter-spacing: .12em;
          opacity: .68;
          text-align: right;
        }
        .portal-bottom { align-items: flex-end; }
        .portal-bottom h3 {
          font: 700 clamp(17px, 2vw, 21px) var(--font-heading, sans-serif);
          margin: 0 0 9px;
        }
        .portal-bottom p {
          font: 500 13px/1.65 var(--font-body, sans-serif);
          opacity: .72;
          margin: 0;
          max-width: 270px;
        }
        .portal-arrow {
          flex: 0 0 38px;
          width: 38px; height: 38px;
          display: grid; place-items: center;
          border-radius: 50%;
          background: rgba(46,58,154,.1);
          font-size: 20px;
          transition: transform .25s ease, background .25s ease;
        }
        .portal-dark .portal-arrow { background: rgba(255,255,255,.14); }
        .portal-card:hover .portal-arrow { transform: translate(3px,-3px); background: #ffd60a; color: #12163f; }
        @media (max-width: 850px) {
          .portal-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 560px) {
          .portal-grid { grid-template-columns: 1fr; gap: 12px; }
          .portal-card { min-height: 180px; padding: 20px; }
          .portal-access { padding-left: 20px; padding-right: 20px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .portal-card, .portal-arrow { transition: none; }
        }
      `}</style>
    </section>
  );
}
