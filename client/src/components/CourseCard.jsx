
import { Link } from "react-router-dom";
import {
  Clock3, Users, Star, Bookmark, ArrowUpRight
} from "lucide-react";

const courseImages = {
  technology: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=85",
  programming: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800&q=85",
  business: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=85",
  design: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=85",
  language: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&q=85",
  default: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=85"
};

function getCourseImage(category = "") {
  const name = category.toLowerCase();

  const match = Object.keys(courseImages).find(
    (key) => key !== "default" && name.includes(key)
  );

  return courseImages[match || "default"];
}

export default function CourseCard({
  course,
  isBookmarked = false,
  onToggleBookmark
}) {
  const image = getCourseImage(course.category);

  return (
    <article className="bfa-course-card">

      <Link to={`/courses/${course.id}`} className="bfa-course-image">
        <img src={image} alt={course.title} loading="lazy" />

        <span className="bfa-course-category">
          {course.category}
        </span>

        <span className="bfa-course-level">
          {course.level || "Beginner"}
        </span>
      </Link>

      <div className="bfa-course-body">

        <div className="bfa-course-rating">
          {Number(course.review_count) > 0 ? (
            <>
              <Star size={15} fill="currentColor" />
              <strong>{Number(course.avg_rating).toFixed(1)}</strong>
              <span>({course.review_count} reviews)</span>
            </>
          ) : (
            <span>New Learning Program</span>
          )}

          {onToggleBookmark && (
            <button
              type="button"
              className={`bfa-bookmark ${isBookmarked ? "saved" : ""}`}
              onClick={() => onToggleBookmark(course.id)}
              aria-label={isBookmarked ? "Remove bookmark" : "Save course"}
            >
              <Bookmark size={17} fill={isBookmarked ? "currentColor" : "none"} />
            </button>
          )}
        </div>

        <Link to={`/courses/${course.id}`} className="bfa-course-title">
          {course.title}
        </Link>

        <p className="bfa-course-description">
          {course.description || "Explore this program and develop valuable knowledge and skills."}
        </p>

        <div className="bfa-course-details">
          <span><Clock3 size={15} /> {course.duration || "Flexible"}</span>
          <span><Users size={15} /> {course.teacher || "Academy Faculty"}</span>
        </div>

        <div className="bfa-course-bottom">
          <div>
            <small>Course Fee</small>
            <strong>Rs. {Number(course.fee || 0).toLocaleString("en-PK")}</strong>
          </div>

          <Link to={`/courses/${course.id}`} className="bfa-course-link">
            Details <ArrowUpRight size={17} />
          </Link>
        </div>

      </div>
    </article>
  );
}
