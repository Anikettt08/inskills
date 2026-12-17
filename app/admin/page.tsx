import { Shell, Card } from "../components/Shell";

export const metadata = { title: "Admin | inSkills Leaderboard" };

// TODO: gate by admin role. Read/write framework_config, consent_audit, contestation.
export default function Page() {
  return (
    <Shell title="Admin" sub="Scoring rules, consent logs and open items.">
      <Card title="Framework rules">Edit FrameworkConfig values (multipliers, caps, tier %). Course.framework_id stays locked after creation.</Card>
      <Card title="Consent audit">Append-only log of every consent change and verification. Verify a student's signed form to unlock data capture.</Card>
      <Card title="Open items">Contested insights (7-day SLA), overdue course closures (more than 14 days past end date), rejected writes.</Card>
    </Shell>
  );
}
