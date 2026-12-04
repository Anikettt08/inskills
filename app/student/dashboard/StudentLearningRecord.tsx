import { createClient } from "@/lib/supabase/server";

type Props = {
  studentId: string;
};

export async function StudentLearningRecord({ studentId }: Props) {
  const supabase = await createClient();

  const [totalResult, roleResult, progressResult, pointsResult] = await Promise.all([
    supabase.rpc("my_total_points"),
    supabase
      .from("role_performance")
      .select("id,session_id,role_code,rating_average,points_awarded,max_points,status,computed_at")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false }),

    supabase
      .from("module_progress")
      .select("id,module_id,points_awarded,max_points_snapshot,facilitator_remark,status,saved_at")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false }),

    supabase
      .from("leaderboard_points")
      .select("id,source_type,rule_code,reason_text,points_awarded,max_points,awarded_at")
      .eq("student_id", studentId)
      .order("awarded_at", { ascending: false })
      .limit(20),
  ]);

  const roles = roleResult.data ?? [];
  const progress = progressResult.data ?? [];
  const points = pointsResult.data ?? [];

  const sessionIds = [...new Set(roles.map((item) => item.session_id))];
  const moduleIds = [...new Set(progress.map((item) => item.module_id))];

  const [sessionsResult, modulesResult] = await Promise.all([
    sessionIds.length
      ? supabase.from("sessions").select("id,title,session_date").in("id", sessionIds)
      : Promise.resolve({ data: [], error: null }),

    moduleIds.length
      ? supabase.from("modules").select("id,title,module_number").in("id", moduleIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const sessionRows = (sessionsResult.data ?? []) as Array<{
    id: string;
    title: string;
    session_date: string;
  }>;

  const moduleRows = (modulesResult.data ?? []) as Array<{
    id: string;
    title: string;
    module_number: number;
  }>;

  const sessionMap = new Map(
    sessionRows.map((item) => [item.id, item])
  );

  const moduleMap = new Map(
    moduleRows.map((item) => [item.id, item])
  );

  const loadError =
    !!roleResult.error ||
    !!progressResult.error ||
    !!pointsResult.error ||
    !!sessionsResult.error ||
    !!modulesResult.error;

  const totalPoints = Number(totalResult.data ?? 0);

  return (
    <section className="student-learning-record">
      <div className="student-learning-heading">
        <div>
          <p className="student-dash-eyebrow">YOUR ACADEMIC RECORD</p>
          <h2>My Learning Record</h2>
          <p>Review your roles, module progress and recorded points.</p>
        </div>
        <div className="learning-total">
          <strong>{totalPoints.toFixed(1)}</strong>
          <span>Recorded points</span>
        </div>
      </div>

      {loadError ? (
        <p className="learning-empty">
          Some learning records could not be loaded. Please try again later.
        </p>
      ) : (
        <>
          <div className="learning-section">
            <h3>Role Performance</h3>
            {roles.length === 0 ? (
              <p className="learning-empty">No role-performance records are available yet.</p>
            ) : (
              <div className="learning-list">
                {roles.map((item) => {
                  const session = sessionMap.get(item.session_id);
                  return (
                    <article className="learning-row" key={item.id}>
                      <div>
                        <strong>{item.role_code}</strong>
                        <span>{session?.title ?? "Session"}</span>
                        <small>{session?.session_date ?? "Date unavailable"}</small>
                      </div>
                      <div className="learning-score">
                        <strong>{Number(item.points_awarded).toFixed(1)} / {Number(item.max_points).toFixed(1)}</strong>
                        <span>{item.status === "computed" ? "Finalised" : item.status.replace("_", " ")}</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <div className="learning-section">
            <h3>Module Progress</h3>
            {progress.length === 0 ? (
              <p className="learning-empty">No module scores have been published yet.</p>
            ) : (
              <div className="learning-list">
                {progress.map((item) => {
                  const module = moduleMap.get(item.module_id);
                  return (
                    <article className="learning-row" key={item.id}>
                      <div>
                        <strong>
                          {module ? `Module ${module.module_number}: ${module.title}` : "Module"}
                        </strong>
                        <span>{item.status.toUpperCase()}</span>
                        {item.facilitator_remark && <small>{item.facilitator_remark}</small>}
                      </div>
                      <div className="learning-score">
                        <strong>{Number(item.points_awarded).toFixed(1)} / {Number(item.max_points_snapshot).toFixed(1)}</strong>
                        <span>Points</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <div className="learning-section">
            <h3>Points History</h3>
            {points.length === 0 ? (
              <p className="learning-empty">No leaderboard points have been recorded yet.</p>
            ) : (
              <div className="learning-list">
                {points.map((item) => (
                  <article className="learning-row" key={item.id}>
                    <div>
                      <strong>{item.reason_text}</strong>
                      <span>{item.rule_code}</span>
                      <small>{new Date(item.awarded_at).toLocaleDateString("en-IN")}</small>
                    </div>
                    <div className="learning-score">
                      <strong>+{Number(item.points_awarded).toFixed(1)}</strong>
                      <span>{item.source_type.replace("_", " ")}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}