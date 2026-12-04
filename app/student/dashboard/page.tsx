import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { TLink } from "../../components/Transition";
import { DashboardSignOut } from "./DashboardSignOut";
import { StudentLearningRecord } from "./StudentLearningRecord";
import { StudentDashboardHeader } from "./StudentDashboardHeader";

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
      <StudentDashboardHeader />

      <section className="student-dash-welcome dashboard-hero">
        <div className="dashboard-hero-copy">
          <p className="student-dash-eyebrow">YOUR LEARNING SPACE</p>
          <h1>Welcome back,<br /><span>{displayName}.</span></h1>
          <p className="student-dash-email">{user.email}</p>
          <p className="dashboard-hero-note">
            Your progress, learning activity and campus journey — all in one place.
          </p>
          <a className="dashboard-hero-link" href="#profile">
            Explore your dashboard <span aria-hidden="true">↘</span>
          </a>
        </div>
        <div className="dashboard-hero-art" aria-hidden="true">
          <span className="dashboard-art-orbit dashboard-art-orbit-one" />
          <span className="dashboard-art-orbit dashboard-art-orbit-two" />
          <span className="dashboard-art-spark dashboard-art-spark-one">✳</span>
          <span className="dashboard-art-spark dashboard-art-spark-two">✦</span>
          <span className="student-dash-avatar">{initial}</span>
          <span className="dashboard-art-caption">LEARN · GROW · LEAD</span>
        </div>
      </section>

      <section className="dashboard-overview" aria-label="Dashboard overview">
        <article className="dashboard-overview-card overview-profile">
          <span className="overview-icon" aria-hidden="true">◎</span>
          <div>
            <p>STUDENT PROFILE</p>
            <strong>{profileReady ? "Profile ready" : "Setup pending"}</strong>
            <small>{profileReady ? "Your student details are available" : "Waiting for your student record"}</small>
          </div>
          <a href="#profile" aria-label="Go to student profile">↗</a>
        </article>
        <article className="dashboard-overview-card overview-attendance">
          <span className="overview-icon" aria-hidden="true">▦</span>
          <div>
            <p>ATTENDANCE</p>
            <strong>{profileReady ? (attendanceLoadError ? "Unavailable" : `${attendance.length} records`) : "Not available yet"}</strong>
            <small>{profileReady ? "Your recorded sessions" : "Appears after profile setup"}</small>
          </div>
          <a href="#attendance" aria-label="Go to attendance">↗</a>
        </article>
        <article className="dashboard-overview-card overview-learning">
          <span className="overview-icon" aria-hidden="true">✧</span>
          <div>
            <p>LEARNING RECORD</p>
            <strong>{profileReady ? "Ready to explore" : "Coming up next"}</strong>
            <small>{profileReady ? "Points and learning progress" : "Unlocks when your profile is linked"}</small>
          </div>
          <a href={profileReady ? "#learning-record" : "#profile"} aria-label="Go to learning record">↗</a>
        </article>
      </section>

      <section id="profile" className="student-dash-card student-dash-profile dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <p className="student-dash-eyebrow">YOUR DETAILS</p>
            <h2>My Student Profile</h2>
          </div>
          <span className={profileReady ? "dashboard-status status-ready" : "dashboard-status status-pending"}>
            <i /> {profileReady ? "PROFILE ACTIVE" : "AWAITING SETUP"}
          </span>
        </div>
        {profileReady ? (
          <div className="student-profile-details dashboard-profile-grid">
            <p><span>Full name</span><strong>{student.full_name}</strong></p>
            <p><span>Student ID</span><strong>{student.id}</strong></p>
            <p><span>Student number</span><strong>{student.student_number || "Not assigned"}</strong></p>
            <p><span>Course</span><strong>{course ? `${course.course_name} (${course.course_code})` : "Not assigned"}</strong></p>
            <p><span>Batch</span><strong>{batch ? `${batch.batch_name} (${batch.batch_code})` : "Not assigned"}</strong></p>
            <p><span>Email</span><strong>{student.email}</strong></p>
          </div>
        ) : (
          <div className="dashboard-empty-state">
            <span className="dashboard-empty-icon" aria-hidden="true">✧</span>
            <div>
              <h3>Your student profile is not linked yet</h3>
              <p>Once the programme administrator adds your student record using this email address, your course, batch, attendance and learning details will appear here.</p>
            </div>
            <span className="dashboard-empty-step">01</span>
          </div>
        )}
      </section>

      <section id="attendance" className="student-dash-card dashboard-panel dashboard-attendance" style={{ marginBottom: 24 }}>
        <div className="dashboard-panel-heading">
          <div>
            <p className="student-dash-eyebrow">SHOWING UP MATTERS</p>
            <h2>My Attendance</h2>
          </div>
          <span className="dashboard-panel-mark" aria-hidden="true">▦</span>
        </div>
        {attendanceLoadError ? (
          <p>Attendance could not be loaded. Please try again later.</p>
        ) : !profileReady ? (
          <div className="dashboard-inline-empty">
            <span aria-hidden="true">◷</span>
            <div><strong>Your attendance timeline is waiting</strong><p>Attendance records will appear here after your student profile is linked.</p></div>
          </div>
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

      {profileReady && (
        <div id="learning-record">
          <StudentLearningRecord studentId={student.id} />
        </div>
      )}



      <footer className="student-dash-footer">
        <span>inSkills AI Leaderboard</span>
        <TLink href="/">Back to home</TLink>
      </footer>
    </main>
  );
}
