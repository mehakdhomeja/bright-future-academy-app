import { useEffect, useState } from "react";
import { api, getStoredUser } from "../api";
import CourseCard from "../components/CourseCard";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const user = getStoredUser();

  useEffect(() => {
    api("/api/categories").then(setCategories).catch(() => {});
    if (user) {
      api("/api/student/dashboard")
        .then((d) => setBookmarkedIds(d.bookmarks.map((b) => b.id)))
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ search, category, level });
    api(`/api/courses?${params.toString()}`)
      .then(setCourses)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [search, category, level]);

  const toggleBookmark = async (courseId) => {
    try {
      const res = await api(`/api/student/bookmarks/${courseId}`, { method: "POST" });
      setBookmarkedIds((prev) =>
        res.bookmarked ? [...prev, courseId] : prev.filter((id) => id !== courseId)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2>Explore Course Catalog</h2>
          <p>Filter by subject category, skill level, or instructor name.</p>
        </div>
      </div>

      <div className="filter-bar">
        <input
          placeholder="Search courses, topics, or instructors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p style={{ color: "var(--muted)" }}>Loading courses...</p>}
      {!loading && courses.length === 0 && (
        <div className="panel">
          <p style={{ margin: 0, color: "var(--muted)" }}>
            No courses matched your current filters. Try clearing the search box or category filter.
          </p>
        </div>
      )}

      <div className="grid">
        {courses.map((c) => (
          <CourseCard
            key={c.id}
            course={c}
            isBookmarked={bookmarkedIds.includes(c.id)}
            onToggleBookmark={user ? toggleBookmark : null}
          />
        ))}
      </div>
    </>
  );
}
