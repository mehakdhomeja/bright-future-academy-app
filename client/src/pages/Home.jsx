import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, BookOpen, CheckCircle2, Sparkles } from "lucide-react";
import { api, getStoredUser } from "../api";
import { ACADEMY } from "../config";
import CourseCard from "../components/CourseCard";

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [error, setError] = useState("");
  const user = getStoredUser();

  useEffect(() => {
    Promise.all([api("/api/courses"), api("/api/teachers")])
      .then(([c, t]) => {
        setCourses(c.slice(0, 3));
        setTeachers(t);
      })
      .catch((e) => setError(`${e.message}. Make sure the PostgreSQL backend server is running.`));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-badge">
          <Sparkles size={14} /> Admissions Open for 2026 Batches
        </div>
        <h1>Build Practical Skills That Accelerate Your Future</h1>
        <p>{ACADEMY.tagline}</p>

        <div className="hero-actions">
          <Link to="/courses" className="btn" style={{ background: "#fff", color: "#1e3a8a" }}>
            Explore All Courses <ArrowRight size={17} />
          </Link>
          {user ? (
            <Link
              to={user.role === "admin" ? "/admin" : "/dashboard"}
              className="btn"
              style={{ background: "rgba(255,255,255,0.16)", borderColor: "rgba(255,255,255,0.3)" }}
            >
              Open My Dashboard
            </Link>
          ) : (
            <Link
              to="/register"
              className="btn"
              style={{ background: "rgba(255,255,255,0.16)", borderColor: "rgba(255,255,255,0.3)" }}
            >
              Create Student Account
            </Link>
          )}
        </div>

        <div className="hero-stats">
          <div className="hero-stat">
            <strong>100%</strong>
            <span>Project-Based Learning</span>
          </div>
          <div className="hero-stat">
            <strong>{teachers.length || 4}+</strong>
            <span>Certified Instructors</span>
          </div>
          <div className="hero-stat">
            <strong>Live + Lab</strong>
            <span>Interactive Mentorship</span>
          </div>
          <div className="hero-stat">
            <strong>Verified</strong>
            <span>Completion Certificates</span>
          </div>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="section-head">
        <div>
          <h2>Featured Programs</h2>
          <p>Carefully structured courses designed for career growth and academic excellence.</p>
        </div>
        <Link to="/courses" className="btn btn-secondary btn-sm">
          View All Courses <ArrowRight size={15} />
        </Link>
      </div>

      <div className="grid">
        {courses.map((c) => (
          <CourseCard key={c.id} course={c} />
        ))}
      </div>

      <div className="section-head" style={{ marginTop: 48 }}>
        <div>
          <h2>Meet Our Faculty</h2>
          <p>Learn directly from experienced educators and industry practitioners.</p>
        </div>
      </div>

      <div className="grid">
        {teachers.map((t) => (
          <div className="card" key={t.id}>
            <div className="avatar" style={{ background: t.avatar_color || "#1e3a8a" }}>
              {t.name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")}
            </div>
            <h3>{t.name}</h3>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
              <span className="badge">{t.subject}</span>
              {t.experience && <span className="badge badge-level">{t.experience}</span>}
            </div>
            {t.qualification && (
              <p style={{ margin: "0 0 8px", fontSize: "0.82rem", fontWeight: 600, color: "#334155" }}>
                <Award size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
                {t.qualification}
              </p>
            )}
            <p className="card-desc" style={{ WebkitLineClamp: 3, marginBottom: 0 }}>
              {t.bio}
            </p>
          </div>
        ))}
      </div>

      <div className="panel" style={{ marginTop: 48, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
        <div>
          <h3 style={{ margin: "0 0 6px", fontSize: "1.25rem" }}>
            <BookOpen size={20} style={{ verticalAlign: "middle", marginRight: 8, color: "#1e3a8a" }} />
            Track Your Learning in Your Personal Student Dashboard
          </h3>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.94rem" }}>
            Register as a student to enroll in courses, bookmark favorites, check off completed syllabus modules, and rate instructors.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <CheckCircle2 size={18} color="#059669" />
          <Link to={user ? "/dashboard" : "/register"} className="btn">
            {user ? "Go to Dashboard" : "Register Free"}
          </Link>
        </div>
      </div>
    </>
  );
}
