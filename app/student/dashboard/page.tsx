import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { TLink } from "../../components/Transition";
import { DashboardSignOut } from "./DashboardSignOut";
import { StudentLearningRecord } from "./StudentLearningRecord";

export const instant = false;

export const metadata = {
  title: "Student Dashboard | inSkills Leaderboard",
};


export default function StudentDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="student-dashboard" aria-busy="true">
          <section className="student-dash-card">
            <p>Loading your student dashboard...</p>
          </section>
        </main>
      }
    >
      <StudentDashboardContent />
    </Suspense>
  );
}


async function StudentDashboardContent() {
  // This page depends on the incoming request (Supabase auth cookies).
  // Keep request-time work out of the Cache Components prerender.
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) redirect("/login/student");

  const { data: role, error: roleError } = await supabase.rpc("my_role");

  if (roleError || role !== "student") {
    redirect(role === "admin" ? "/login/admin" : "/login/student");
  }

  const { data: student, error: profileError } = await supabase
    .from("students")
    .select(`
      id,
      full_name,
      email,
      student_number,
      batch_id,
      courses ( course_name, course_code ),
      batches ( batch_name, batch_code )
    `)
    .eq("email", user.email ?? "")
    .maybeSingle();

  const profileReady = !profileError && !!student;
  const displayName = profileReady ? student.full_name : "Student";
  const initial = displayName.charAt(0).toUpperCase();

  const course = profileReady
    ? (student.courses as unknown as { course_name: string; course_code: string }[] | null)?.[0] ?? null
    : null;

  const batch = profileReady
    ? (student.batches as unknown as { batch_name: string; batch_code: string }[] | null)?.[0] ?? null
    : null;

  let attendance: {
    attendance_status: string;
    session_id: string;
    marked_at: string;
  }[] = [];

  let sessionMap = new Map<string, {
    title: string;
    session_date: string;
    session_type: string;
    session_number: number | null;
  }>();

  let attendanceLoadError = false;

  if (profileReady) {
    const { data: attendanceRows, error: attendanceError } = await supabase
      .from("attendance_events")
      .select("attendance_status, session_id, marked_at")
      .eq("student_id", student.id)
      .order("marked_at", { ascending: false });

    if (attendanceError) {
      attendanceLoadError = true;
    } else {
      attendance = attendanceRows ?? [];
    }

    const sessionIds = [...new Set(attendance.map((item) => item.session_id))];

    if (sessionIds.length > 0) {
      const { data: sessionRows, error: sessionsError } = await supabase
        .from("sessions")
        .select("id, title, session_date, session_type, session_number")
        .in("id", sessionIds);

      if (sessionsError) {
        attendanceLoadError = true;
      } else {
        sessionMap = new Map(
          (sessionRows ?? []).map((session) => [
            session.id,
            {
              title: session.title,
              session_date: session.session_date,
              session_type: session.session_type,
              session_number: session.session_number,
            },
          ])
        );
      }
    }
  }

  const presentCount = attendance.filter((item) => item.attendance_status === "present").length;
  const absentCount = attendance.filter((item) => item.attendance_status === "absent").length;
  const excusedCount = attendance.filter((item) => item.attendance_status === "excused").length;
  const countedSessions = presentCount + absentCount;
  const attendancePercentage = countedSessions > 0
    ? Math.round((presentCount / countedSessions) * 100)
    : 0;

  return (
    <main className="student-dashboard">
      <header className="student-dash-header">
        <TLink href="/" className="student-dash-brand">
          <span className="student-dash-mark">i</span>
          <span>inSkills</span>
        </TLink>
        <div className="student-dash-actions">
          <span className="student-dash-label">STUDENT PORTAL</span>
          <DashboardSignOut />
        </div>
      </header>

      <section className="student-dash-welcome">
        <div>
          <p className="student-dash-eyebrow">YOUR LEARNING SPACE</p>
          <h1>Welcome, {displayName}.</h1>
          <p className="student-dash-email">{user.email}</p>
        </div>
        <span className="student-dash-avatar">{initial}</span>
      </section>

      <section className="student-dash-card student-dash-profile">
        <h2>My Student Profile</h2>
        {profileReady ? (
          <div className="student-profile-details">
            <p><strong>Full name:</strong> {student.full_name}</p>
            <p><strong>Student ID:</strong> {student.id}</p>
            <p><strong>Student number:</strong> {student.student_number || "Not assigned"}</p>
            <p><strong>Course:</strong> {course ? `${course.course_name} (${course.course_code})` : "Not assigned"}</p>
            <p><strong>Batch:</strong> {batch ? `${batch.batch_name} (${batch.batch_code})` : "Not assigned"}</p>
          </div>
        ) : (
          <p>Your student profile has not been added yet. Please contact the programme administrator.</p>
        )}
      </section>

      <section className="student-dash-card" style={{ marginBottom: 24 }}>
        <h2>My Attendance</h2>
        {attendanceLoadError ? (
          <p>Attendance could not be loaded. Please try again later.</p>
        ) : !profileReady ? (
          <p>Your attendance will appear once your student profile is created.</p>
        ) : (
          <>
            <div className="student-dash-grid">
              <article className="student-dash-card">
                <h3>Present</h3>
                <p>{presentCount}</p>
              </article>
              <article className="student-dash-card">
                <h3>Absent</h3>
                <p>{absentCount}</p>
              </article>
              <article className="student-dash-card">
                <h3>Excused</h3>
                <p>{excusedCount}</p>
              </article>
              <article className="student-dash-card">
                <h3>Attendance</h3>
                <p>{attendancePercentage}%</p>
              </article>
            </div>

            <h3 style={{ marginTop: 24 }}>Attendance History</h3>
            {attendance.length === 0 ? (
              <p>No attendance records have been added yet.</p>
            ) : (
              <div className="student-profile-details">
                {attendance.map((item) => {
                  const session = sessionMap.get(item.session_id);
                  return (
                    <p key={`${item.session_id}-${item.marked_at}`}>
                      <strong>{session?.title ?? "Session"}</strong>
                      {" — "}
                      {session?.session_date ?? "Date unavailable"}
                      {" — "}
                      <span>{item.attendance_status.toUpperCase()}</span>
                    </p>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

      {profileReady && <StudentLearningRecord studentId={student.id} />}



      <footer className="student-dash-footer">
        <span>inSkills AI Leaderboard</span>
        <TLink href="/">Back to home</TLink>
      </footer>
    </main>
  );
}
