import { useEffect, useState } from "react";
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Mail,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { api } from "../api";

const emptyCourse = {
  title: "",
  category: "",
  description: "",
  fee: 0,
  duration: "",
  schedule: "Mon, Wed, Fri",
  teacher: "",
  level: "Beginner",
  seats: 30,
  syllabusText: "",
};

const emptyTeacher = {
  name: "",
  subject: "",
  qualification: "",
  experience: "",
  bio: "",
  avatar_color: "#1e3a8a",
};

export default function Admin() {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState({
    courses: 0,
    students: 0,
    enrollments: 0,
    pending: 0,
    messages: 0,
    revenue: 0,
    categoryBreakdown: [],
  });
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [messages, setMessages] = useState([]);

  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [editCourseId, setEditCourseId] = useState(null);
  const [teacherForm, setTeacherForm] = useState(emptyTeacher);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAll = () => {
    Promise.all([
      api("/api/admin/stats"),
      api("/api/courses"),
      api("/api/admin/enrollments"),
      api("/api/admin/students"),
      api("/api/teachers"),
      api("/api/admin/contacts"),
    ])
      .then(([s, c, e, st, t, m]) => {
        setStats(s);
        setCourses(c);
        setEnrollments(e);
        setStudents(st);
        setTeachers(t);
        setMessages(m);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveCourse = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      const payload = {
        ...courseForm,
        fee: Number(courseForm.fee),
        seats: Number(courseForm.seats),
        syllabus: courseForm.syllabusText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      };
      if (editCourseId) {
        await api(`/api/courses/${editCourseId}`, { method: "PUT", body: payload });
        setNotice("Course updated in PostgreSQL.");
      } else {
        await api("/api/courses", { method: "POST", body: payload });
        setNotice("New course created.");
      }
      setCourseForm(emptyCourse);
      setEditCourseId(null);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEditCourse = (c) => {
    setCourseForm({
      title: c.title || "",
      category: c.category || "",
      description: c.description || "",
      fee: c.fee || 0,
      duration: c.duration || "",
      schedule: c.schedule || "",
      teacher: c.teacher || "",
      level: c.level || "Beginner",
      seats: c.seats || 30,
      syllabusText: Array.isArray(c.syllabus) ? c.syllabus.join("\n") : "",
    });
    setEditCourseId(c.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteCourse = async (id) => {
    if (!confirm("Delete this course permanently?")) return;
    await api(`/api/courses/${id}`, { method: "DELETE" });
    loadAll();
  };

  const updateEnrollmentStatus = async (id, status) => {
    await api(`/api/admin/enrollments/${id}`, { method: "PATCH", body: { status } });
    loadAll();
  };

  const deleteEnrollment = async (id) => {
    if (!confirm("Delete this enrollment record?")) return;
    await api(`/api/admin/enrollments/${id}`, { method: "DELETE" });
    loadAll();
  };

  const addTeacher = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api("/api/teachers", { method: "POST", body: teacherForm });
      setTeacherForm(emptyTeacher);
      setNotice("Instructor added.");
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteTeacher = async (id) => {
    if (!confirm("Remove this instructor?")) return;
    await api(`/api/teachers/${id}`, { method: "DELETE" });
    loadAll();
  };

  const deleteMessage = async (id) => {
    await api(`/api/admin/contacts/${id}`, { method: "DELETE" });
    loadAll();
  };

  return (
    <>
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2>Administrator Dashboard</h2>
          <p>Manage courses, student enrollments, faculty, and PostgreSQL analytics.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="tabs">
        <button className={`tab-btn ${tab === "overview" ? "active" : ""}`} onClick={() => setTab("overview")}>
          <BarChart3 size={16} /> Overview
        </button>
        <button className={`tab-btn ${tab === "courses" ? "active" : ""}`} onClick={() => setTab("courses")}>
          <BookOpen size={16} /> Courses ({courses.length})
        </button>
        <button className={`tab-btn ${tab === "enrollments" ? "active" : ""}`} onClick={() => setTab("enrollments")}>
          <ClipboardList size={16} /> Enrollments ({enrollments.length})
        </button>
        <button className={`tab-btn ${tab === "teachers" ? "active" : ""}`} onClick={() => setTab("teachers")}>
          <GraduationCap size={16} /> Faculty ({teachers.length})
        </button>
        <button className={`tab-btn ${tab === "students" ? "active" : ""}`} onClick={() => setTab("students")}>
          <Users size={16} /> Students ({students.length})
        </button>
        <button className={`tab-btn ${tab === "messages" ? "active" : ""}`} onClick={() => setTab("messages")}>
          <Mail size={16} /> Inbox ({messages.length})
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {tab === "overview" && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <span>Approved Fee Revenue</span>
              <h3 style={{ color: "#059669" }}>Rs. {Number(stats.revenue).toLocaleString()}</h3>
            </div>
            <div className="kpi-card">
              <span>Active Courses</span>
              <h3>{stats.courses}</h3>
            </div>
            <div className="kpi-card">
              <span>Registered Students</span>
              <h3>{stats.students}</h3>
            </div>
            <div className="kpi-card">
              <span>Total Enrollments</span>
              <h3>{stats.enrollments}</h3>
            </div>
            <div className="kpi-card">
              <span>Pending Approvals</span>
              <h3 style={{ color: "#d97706" }}>{stats.pending}</h3>
            </div>
            <div className="kpi-card">
              <span>Contact Messages</span>
              <h3>{stats.messages}</h3>
            </div>
          </div>

          <div className="panel">
            <h3 style={{ margin: "0 0 14px" }}>Enrollments by Subject Category</h3>
            {stats.categoryBreakdown?.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {stats.categoryBreakdown.map((item) => {
                  const maxVal = Math.max(...stats.categoryBreakdown.map((x) => x.enrollments), 1);
                  const widthPct = Math.round((item.enrollments / maxVal) * 100);
                  return (
                    <div key={item.category}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", fontWeight: 600 }}>
                        <span>{item.category}</span>
                        <span>{item.enrollments} applications</span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${widthPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: "var(--muted)" }}>No enrollment analytics available yet.</p>
            )}
          </div>
        </>
      )}

      {/* COURSES TAB */}
      {tab === "courses" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div className="panel">
            <h3 style={{ margin: "0 0 14px" }}>
              {editCourseId ? "Edit Course Details" : "Create New Course"}
            </h3>
            <form onSubmit={saveCourse} className="form-stack">
              <div className="form-grid">
                <div className="field">
                  <label>Course Title</label>
                  <input
                    required
                    placeholder="e.g., Full-Stack Web Development"
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Category</label>
                  <input
                    required
                    placeholder="e.g., Computer Science, School Academics"
                    value={courseForm.category}
                    onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Fee (PKR)</label>
                  <input
                    type="number"
                    value={courseForm.fee}
                    onChange={(e) => setCourseForm({ ...courseForm, fee: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Duration</label>
                  <input
                    placeholder="e.g., 3 Months"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Schedule</label>
                  <input
                    placeholder="e.g., Mon, Wed, Fri (4 PM - 6 PM)"
                    value={courseForm.schedule}
                    onChange={(e) => setCourseForm({ ...courseForm, schedule: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Instructor</label>
                  <input
                    placeholder="e.g., Sir Ahmed Raza"
                    value={courseForm.teacher}
                    onChange={(e) => setCourseForm({ ...courseForm, teacher: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Difficulty Level</label>
                  <select
                    value={courseForm.level}
                    onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>
                <div className="field">
                  <label>Total Seats</label>
                  <input
                    type="number"
                    value={courseForm.seats}
                    onChange={(e) => setCourseForm({ ...courseForm, seats: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label>Course Description</label>
                <textarea
                  rows={2}
                  placeholder="Overview of skills students will gain..."
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Syllabus Modules (One module per line)</label>
                <textarea
                  rows={4}
                  placeholder={"Module 1: Introduction & Setup\nModule 2: Core Concepts\nModule 3: Capstone Project"}
                  value={courseForm.syllabusText}
                  onChange={(e) => setCourseForm({ ...courseForm, syllabusText: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn">
                  <Plus size={16} /> {editCourseId ? "Update Course" : "Publish Course"}
                </button>
                {editCourseId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setCourseForm(emptyCourse);
                      setEditCourseId(null);
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Category</th>
                  <th>Instructor</th>
                  <th>Fee</th>
                  <th>Enrolled</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.title}</strong>
                      <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                        {c.level} • {c.duration}
                      </div>
                    </td>
                    <td>{c.category}</td>
                    <td>{c.teacher || "-"}</td>
                    <td>Rs. {Number(c.fee).toLocaleString()}</td>
                    <td>{c.enrolled_count || 0} / {c.seats}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => startEditCourse(c)}>
                          Edit
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteCourse(c.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ENROLLMENTS TAB */}
      {tab === "enrollments" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Contact</th>
                <th>Course</th>
                <th>Notes</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.student_name}</strong>
                    <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                      {new Date(a.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td>
                    <div>{a.student_email}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{a.phone || "-"}</div>
                  </td>
                  <td>{a.course_title || "-"}</td>
                  <td style={{ maxWidth: 220 }}>{a.message || "-"}</td>
                  <td>
                    <span className={`status ${a.status}`}>{a.status}</span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => updateEnrollmentStatus(a.id, "approved")}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => updateEnrollmentStatus(a.id, "rejected")}
                      >
                        Reject
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteEnrollment(a.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {enrollments.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--muted)" }}>
                    No enrollment applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TEACHERS TAB */}
      {tab === "teachers" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div className="panel">
            <h3 style={{ margin: "0 0 14px" }}>Add New Faculty Member</h3>
            <form onSubmit={addTeacher} className="form-stack">
              <div className="form-grid">
                <div className="field">
                  <label>Full Name</label>
                  <input
                    required
                    placeholder="e.g., Dr. Kamran Shah"
                    value={teacherForm.name}
                    onChange={(e) => setTeacherForm({ ...teacherForm, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Primary Subject</label>
                  <input
                    required
                    placeholder="e.g., Database Systems"
                    value={teacherForm.subject}
                    onChange={(e) => setTeacherForm({ ...teacherForm, subject: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Qualification</label>
                  <input
                    placeholder="e.g., PhD Computer Science"
                    value={teacherForm.qualification}
                    onChange={(e) => setTeacherForm({ ...teacherForm, qualification: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Experience</label>
                  <input
                    placeholder="e.g., 10+ Years"
                    value={teacherForm.experience}
                    onChange={(e) => setTeacherForm({ ...teacherForm, experience: e.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label>Short Bio</label>
                <textarea
                  rows={2}
                  placeholder="Teaching philosophy and background..."
                  value={teacherForm.bio}
                  onChange={(e) => setTeacherForm({ ...teacherForm, bio: e.target.value })}
                />
              </div>
              <div>
                <button className="btn">Add Instructor</button>
              </div>
            </form>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Subject</th>
                  <th>Qualification</th>
                  <th>Experience</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{t.name}</strong></td>
                    <td>{t.subject}</td>
                    <td>{t.qualification || "-"}</td>
                    <td>{t.experience || "-"}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteTeacher(t.id)}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STUDENTS TAB */}
      {tab === "students" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Courses Applied</th>
                <th>Joined Date</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.email}</td>
                  <td>{s.phone || "-"}</td>
                  <td>{s.total_courses}</td>
                  <td>{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", color: "var(--muted)" }}>
                    No registered students yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* MESSAGES TAB */}
      {tab === "messages" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sender</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.name}</strong>
                    <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{m.email}</div>
                  </td>
                  <td>{m.subject || "General Inquiry"}</td>
                  <td style={{ maxWidth: 320 }}>{m.message}</td>
                  <td>{new Date(m.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteMessage(m.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {messages.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", color: "var(--muted)" }}>
                    Inbox is empty.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
