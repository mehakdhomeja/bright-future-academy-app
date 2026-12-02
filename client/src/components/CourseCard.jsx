import { Link } from "react-router-dom";
import { Bookmark, Clock, Star, Users } from "lucide-react";

export default function CourseCard({ course, isBookmarked = false, onToggleBookmark }) {
  return (
    <article className="card">
      <div className="card-top">
        <span className="badge">{course.category}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className="badge badge-level">{course.level}</span>
          {onToggleBookmark && (
            <button
              type="button"
              onClick={() => onToggleBookmark(course.id)}
              className="btn btn-secondary btn-sm"
              title={isBookmarked ? "Remove from saved courses" : "Save course"}
              style={{ padding: "5px 8px" }}
            >
              <Bookmark
                size={15}
                fill={isBookmarked ? "#1e3a8a" : "none"}
                color={isBookmarked ? "#1e3a8a" : "#64748b"}
              />
            </button>
          )}
        </div>
      </div>

      <h3>{course.title}</h3>
      <p className="card-desc">{course.description}</p>

      <div className="card-meta">
        <span>
          <Clock size={14} /> {course.duration || "Flexible"}
        </span>
        <span>
          <Users size={14} /> {course.teacher || "Faculty"}
        </span>
        {Number(course.review_count) > 0 && (
          <span style={{ color: "#b45309", fontWeight: 600 }}>
            <Star size={14} fill="#f59e0b" color="#f59e0b" /> {course.avg_rating} ({course.review_count})
          </span>
        )}
      </div>

      <div className="card-footer">
        <div className="price">
          Rs. {Number(course.fee).toLocaleString()} <small>/ course</small>
        </div>
        <Link to={`/courses/${course.id}`} className="btn btn-sm">
          View Details
        </Link>
      </div>
    </article>
  );
}
