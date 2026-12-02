import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, BookOpen, CheckSquare, Square, User } from "lucide-react";
import { api, getStoredUser, setAuthSession } from "../api";
import CourseCard from "../components/CourseCard";

export default function StudentDashboard() {
  const [tab, setTab] = useState("learning");
  const [data, setData] = useState({
    stats: { totalEnrolled: 0, approved: 0, pending: 0, savedCourses: 0 },
    enrollments: [],
    bookmarks: [],
  });
  const [profile, setProfile] = useState({ name: "", email: "", phone: "", bio: "" });
  const [profileSaved, setProfileSaved] = useState("");
  const [error, setError] = useState("");

  const loadDashboard = () => {
    Promise.all([api("/api/student/dashboard"), api("/api/auth/me")])
      .then(([dash, me]) => {
        setData(dash);
        setProfile({
          name: me.name || "",
          email: me.email || "",
          phone: me.phone || "",
          bio: me.bio || "",
        });
      })
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const toggleLesson = async (enrollment, lessonIdx) => {
    const current = Array.isArray(enrollment.completed_lessons) ? enrollment.completed_lessons : [];
    const updated = current.includes(lessonIdx)
      ? current.filter((i) => i !== lessonIdx)
      : [...current, lessonIdx];

    try {
      await api(`/api/student/enrollments/${enrollment.id}/progress`, {
        method: "PATCH",
        body: { completed_lessons: updated },
      });
      loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeBookmark = async (courseId) => {
    try {
      await api(`/api/student/bookmarks/${courseId}`, { method: "POST" });
      loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileSaved("");
    setError("");
    try {
      const updatedUser = await api("/api/auth/profile", {
        method: "PUT",
        body: { name: profile.name, phone: profile.phone, bio: profile.bio },
      });
      const token = localStorage.getItem("token");
      if (token) setAuthSession(token, updatedUser);
      setProfileSaved("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  const stored = getStoredUser();

  return (
    <>
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2>Student Dashboard</h2>
          <p>Welcome back, {profile.name || stored?.name}! Track your courses, modules, and saved programs.</p>
        </div>
        <Link to="/courses" className="btn btn-sm">
          Browse More Courses
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="kpi-grid">
        <div className="kpi-card">
          <span>Enrolled Courses</span>
          <h3>{data.stats.totalEnrolled}</h3>
        </div>
        <div className="kpi-card">
          <span>Active (Approved)</span>
          <h3 style={{ color: "#059669" }}>{data.stats.approved}</h3>
        </div>
        <div className="kpi-card">
          <span>Pending Review</span>
          <h3 style={{ color: "#d97706" }}>{data.stats.pending}</h3>
        </div>
        <div className="kpi-card">
          <span>Saved Bookmarks</span>
          <h3 style={{ color: "#1e3a8a" }}>{data.stats.savedCourses}</h3>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab === "learning" ? "active" : ""}`} onClick={() => setTab("learning")}>
          <BookOpen size={16} /> My Courses & Progress
        </button>
        <button className={`tab-btn ${tab === "saved" ? "active" : ""}`} onClick={() => setTab("saved")}>
          <Bookmark size={16} /> Saved Courses ({data.bookmarks.length})
        </button>
        <button className={`tab-btn ${tab === "profile" ? "active" : ""}`} onClick={() => setTab("profile")}>
          <User size={16} /> Profile Settings
        </button>
      </div>

      {tab === "learning" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {data.enrollments.length === 0 ? (
            <div className="panel">
              <p style={{ margin: "0 0 12px", color: "var(--muted)" }}>
                You haven't enrolled in any courses yet.
              </p>
              <Link to="/courses" className="btn btn-sm">
                Explore Courses
              </Link>
            </div>
          ) : (
            data.enrollments.map((enr) => {
              const syllabus = Array.isArray(enr.syllabus) ? enr.syllabus : [];
              const completed = Array.isArray(enr.completed_lessons) ? enr.completed_lessons : [];
              const pct = syllabus.length > 0 ? Math.round((completed.length / syllabus.length) * 100) : 0;

              return (
                <div className="panel" key={enr.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                        <span className="badge">{enr.category}</span>
                        <span className={`status ${enr.status}`}>{enr.status}</span>
                      </div>
                      <h3 style={{ margin: "0 0 4px" }}>{enr.course_title}</h3>
                      <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--muted)" }}>
                        Instructor: {enr.teacher} • Schedule: {enr.schedule} • Fee: Rs. {Number(enr.fee).toLocaleString()}
                      </p>
                    </div>
                    <Link to={`/courses/${enr.course_id}`} className="btn btn-secondary btn-sm">
                      Open Course Page
                    </Link>
                  </div>

                  {enr.status === "approved" && syllabus.length > 0 && (
                    <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.86rem", fontWeight: 600 }}>
                        <span>Syllabus Completion Progress</span>
                        <span>
                          {completed.length} / {syllabus.length} Modules ({pct}%)
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>

                      <div className="syllabus-list">
                        {syllabus.map((mod, idx) => {
                          const isDone = completed.includes(idx);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => toggleLesson(enr, idx)}
                              className="syllabus-item"
                              style={{
                                cursor: "pointer",
                                textAlign: "left",
                                background: isDone ? "#ecfdf5" : "#f8fafc",
                                borderColor: isDone ? "#a7f3d0" : "var(--border)",
                              }}
                            >
                              {isDone ? (
                                <CheckSquare size={18} color="#059669" />
                              ) : (
                                <Square size={18} color="#64748b" />
                              )}
                              <span style={{ textDecoration: isDone ? "line-through" : "none", color: isDone ? "#065f46" : "var(--text)" }}>
                                {mod}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {enr.status === "pending" && (
                    <p style={{ margin: "14px 0 0", fontSize: "0.86rem", color: "#92400e" }}>
                      Your admission request is currently awaiting administrator approval. Once approved, interactive syllabus tracking unlocks automatically.
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "saved" && (
        <>
          {data.bookmarks.length === 0 ? (
            <div className="panel">
              <p style={{ margin: 0, color: "var(--muted)" }}>
                No saved courses yet. Click the bookmark icon on any course card to save it here.
              </p>
            </div>
          ) : (
            <div className="grid">
              {data.bookmarks.map((c) => (
                <CourseCard
                  key={c.id}
                  course={c}
                  isBookmarked={true}
                  onToggleBookmark={removeBookmark}
                />
              ))}
            </div>
          )}
        </>
      )}

      {tab === "profile" && (
        <div className="panel" style={{ maxWidth: 560 }}>
          <h3 style={{ margin: "0 0 14px" }}>Student Profile</h3>
          {profileSaved && <div className="alert alert-success">{profileSaved}</div>}
          <form onSubmit={saveProfile} className="form-stack">
            <div className="field">
              <label>Full Name</label>
              <input
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Email Address (Read-only)</label>
              <input disabled value={profile.email} />
            </div>
            <div className="field">
              <label>Phone Number</label>
              <input
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Academic Bio / Goals</label>
              <textarea
                rows={3}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              />
            </div>
            <div>
              <button className="btn">Save Profile Changes</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
