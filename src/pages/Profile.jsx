import { useState } from "react";
import { supabase } from "../supabaseClient";

export default function Profile({ user, stats }) {
  const [fullName, setFullName] = useState(user.user_metadata?.full_name || "");
  const [studentId, setStudentId] = useState(user.user_metadata?.student_id || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const joinedDate = new Date(user.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const initial = (fullName || user.email)[0]?.toUpperCase();

  async function saveProfile() {
    setSaving(true);
    setMessage("");
    const { error } = await supabase.auth.updateUser({
      data: { full_name: fullName.trim(), student_id: studentId.trim() },
    });
    setMessage(error ? error.message : "Profile updated.");
    setSaving(false);
  }

  return (
    <section className="profile-page">
      <div className="profile-avatar">{initial}</div>
      <h1>{fullName || "Student"}</h1>
      <p className="profile-email">{user.email}</p>
      <p className="profile-meta">Member since {joinedDate}</p>

      <div className="profile-stats">
        <div><strong>{stats.total}</strong><span>Tasks</span></div>
        <div><strong>{stats.completed}</strong><span>Completed</span></div>
        <div><strong>{stats.pending}</strong><span>Pending</span></div>
      </div>

      <div className="profile-form">
        <label htmlFor="fullName">Full name</label>
        <input
          id="fullName"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Enter your name"
        />

        <label htmlFor="studentId">Student ID</label>
        <input
          id="studentId"
          type="text"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          placeholder="e.g. 210123456"
        />

        <button className="btn-primary" onClick={saveProfile} disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </button>
        {message && <p className="profile-message">{message}</p>}
      </div>
    </section>
  );
}