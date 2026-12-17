import { TLink } from "./Transition";

// Neutral wrapper for the new data pages. Uses existing CSS variables only; no global styles touched.
export function Shell({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <main style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 24px 64px" }}>
      <TLink href="/" className="back">&larr; Home</TLink>
      <h1 style={{ fontSize: "2rem", margin: "16px 0 6px" }}>{title}</h1>
      {sub && <p style={{ color: "var(--mute)", margin: "0 0 28px" }}>{sub}</p>}
      {children}
    </main>
  );
}
export const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, padding: 20, marginBottom: 16 }}>
    <h3 style={{ margin: "0 0 12px", fontSize: "1rem" }}>{title}</h3>
    {children}
  </section>
);
