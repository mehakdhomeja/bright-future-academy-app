import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Calendar, CheckCircle2, Clock, Star, Users } from "lucide-react";
import { api, getStoredUser } from "../api";

export default function CourseDetail() {
  const { id } = useParams();
  const user = getStoredUser();

  const [course, setCourse] = useState(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    message: "",
  });
  const [enrollSuccess, setEnrollSuccess] = useState("");
  const [enrollError, setEnrollError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  const loadCourse = () => {
    api(`/api/courses/${id}`)
      .then(setCourse)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    loadCourse();
  }, [id]);

  const submitEnrollment = async (e) => {
    e.preventDefault();
    setEnrollError("");
    setEnrollSuccess("");
    setSubmitting(true);
    try {
      await api("/api/enrollments", {
        method: "POST",
        body: { ...form, course_id: id },
      });
      setEnrollSuccess(
        "Application submitted successfully! You can track its approval status in your Student Dashboard."
      );
      setForm({ ...form, message: "" });
      loadCourse();
    } catch (err) {
      setEnrollError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewMsg("");
    try {
      await api(`/api/courses/${id}/reviews`, {
        method: "POST",
        body: { rating, comment },
      });
      setComment("");
      setReviewMsg("Thank you! Your review has been published.");
      loadCourse();
    } catch (err) {
      setReviewMsg(err.message);
    }
  };

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!course) return <p style={{ color: "var(--muted)" }}>Loading course details...</p>;

  const syllabus = Array.isArray(course.syllabus) ? course.syllabus : [];

  return (
    <>
      <Link
        to="/courses"
        style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--primary)", fontWeight: 600, marginBottom: 18 }}
      >
        <ArrowLeft size={16} /> Back to All Courses
      </Link>

      <div className="detail-layout">
        {/* Left Column: Course Info, Syllabus, Reviews */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div className="panel">
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
              <span className="badge">{course.category}</span>
              <span className="badge badge-level">{course.level}</span>
              {Number(course.review_count) > 0 && (
                <span className="badge" style={{ background: "#fef3c7", color: "#92400e" }}>
                  <Star size={13} fill="#f59e0b" color="#f59e0b" /> {course.avg_rating} ({course.review_count} reviews)
                </span>
              )}
            </div>

            <h1 style={{ margin: "0 0 12px", fontSize: "1.75rem", lineHeight: 1.25 }}>{course.title}</h1>
            <p style={{ color: "#334155", margin: "0 0 20px" }}>{course.description}</p>

            <div className="card-meta" style={{ fontSize: "0.9rem", marginBottom: 0 }}>
              <span>
                <Users size={16} /> Instructor: <strong>{course.teacher || "Faculty"}</strong>
              </span>
              <span>
                <Clock size={16} /> Duration: <strong>{course.duration || "Flexible"}</strong>
              </span>
              <span>
                <Calendar size={16} /> Schedule: <strong>{course.schedule || "Weekdays"}</strong>
              </span>
            </div>
          </div>

          {syllabus.length > 0 && (
            <div className="panel">
              <h3 style={{ margin: "0 0 4px" }}>Course Syllabus & Modules</h3>
              <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--muted)" }}>
                Structured module-by-module learning roadmap
              </p>
              <ul className="syllabus-list">
                {syllabus.map((item, idx) => (
                  <li className="syllabus-item" key={idx}>
                    <CheckCircle2 size={17} color="#1e3a8a" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Student Reviews Section */}
          <div className="panel">
            <h3 style={{ margin: "0 0 14px" }}>Student Reviews ({course.reviews?.length || 0})</h3>

            {user ? (
              <form onSubmit={submitReview} className="form-stack" style={{ marginBottom: 22, paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
                {reviewMsg && <div className="alert alert-success">{reviewMsg}</div>}
                <div className="form-grid">
                  <div className="field">
                    <label>Your Rating</label>
                    <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                      <option value={5}>5 Stars — Excellent</option>
                      <option value={4}>4 Stars — Very Good</option>
                      <option value={3}>3 Stars — Good</option>
                      <option value={2}>2 Stars — Fair</option>
                      <option value={1}>1 Star — Needs Improvement</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label>Write a Review</label>
                  <textarea
                    rows={3}
                    placeholder="Share your experience with this course and instructor..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
                <div>
                  <button className="btn btn-sm">Post Review</button>
                </div>
              </form>
            ) : (
              <p style={{ fontSize: "0.88rem", color: "var(--muted)", marginBottom: 18 }}>
                <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
                  Sign in
                </Link>{" "}
                as a student to leave a rating and review.
              </p>
            )}

            {course.reviews && course.reviews.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {course.reviews.map((r) => (
                  <div
                    key={r.id}
                    style={{ padding: 14, borderRadius: 10, background: "#f8fafc", border: "1px solid var(--border)" }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <strong>{r.user_name}</strong>
                      <span style={{ color: "#b45309", fontWeight: 700, fontSize: "0.85rem" }}>
                        {"★".repeat(r.rating)}
                        {"☆".repeat(5 - r.rating)}
                      </span>
                    </div>
                    {r.comment && <p style={{ margin: 0, fontSize: "0.9rem", color: "#334155" }}>{r.comment}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--muted)" }}>
                No reviews yet. Be the first student to review this course!
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Enrollment Card */}
        <aside className="panel" style={{ position: "sticky", top: 86 }}>
          <div style={{ marginBottom: 16 }}>
            <span style={{ fontSize: "0.82rem", color: "var(--muted)", fontWeight: 600 }}>TOTAL COURSE FEE</span>
            <div className="price" style={{ fontSize: "1.85rem" }}>
              Rs. {Number(course.fee).toLocaleString()}
            </div>
            <span style={{ fontSize: "0.82rem", color: "#059669", fontWeight: 600 }}>
              {course.seats} Total Seats • {course.enrolled_count || 0} Approved Students
            </span>
          </div>

          <h3 style={{ margin: "0 0 12px", fontSize: "1.1rem" }}>Enroll in This Course</h3>
          {enrollSuccess && <div className="alert alert-success">{enrollSuccess}</div>}
          {enrollError && <div className="alert alert-error">{enrollError}</div>}

          <form onSubmit={submitEnrollment} className="form-stack">
            <div className="field">
              <label>Full Name</label>
              <input
                required
                placeholder="Enter your full name"
                value={form.name}
                disabled={Boolean(user)}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Email Address</label>
              <input
                required
                type="email"
                placeholder="you@example.com"
                value={form.email}
                disabled={Boolean(user)}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Phone Number</label>
              <input
                placeholder="+92 300 0000000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Learning Goals / Notes (Optional)</label>
              <textarea
                rows={3}
                placeholder="Tell us about your background or preferred batch timing..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>

            <button className="btn" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Admission Application"}
            </button>
          </form>
        </aside>
      </div>
    </>
  );
}
