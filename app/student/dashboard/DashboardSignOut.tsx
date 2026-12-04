"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function DashboardSignOut() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignOut() {
    if (loading) return;

    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError("Could not sign out. Please try again.");
      setLoading(false);
      return;
    }

    router.replace("/login/student");
    router.refresh();
  }

  return (
    <div className="student-dash-signout-wrap">
      <button
        type="button"
        className="student-dash-signout"
        onClick={handleSignOut}
        disabled={loading}
      >
        {loading ? "Signing out..." : "Sign out"}
      </button>
      {error && <span className="student-dash-signout-error">{error}</span>}
    </div>
  );
}