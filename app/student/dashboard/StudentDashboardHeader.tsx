"use client";

import { TLink } from "../../components/Transition";
import { DashboardSignOut } from "./DashboardSignOut";

const navigation = [
  { href: "#profile", label: "My Profile" },
  { href: "#attendance", label: "Attendance" },
  { href: "#learning-record", label: "Learning Record" },
];

export function StudentDashboardHeader() {
  return (
    <header className="student-dash-header">
      <TLink href="/" className="student-dash-brand" aria-label="inSkills home">
        <span className="student-dash-mark">i</span>
        <span>inSkills</span>
      </TLink>

      <nav className="student-dash-nav" aria-label="Student dashboard navigation">
        {navigation.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="student-dash-actions">
        <span className="student-dash-label">STUDENT PORTAL</span>
        <DashboardSignOut />
      </div>
    </header>
  );
}
