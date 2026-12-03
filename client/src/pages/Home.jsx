
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, BookOpen, GraduationCap, Users, Award,
  Code2, BriefcaseBusiness, Palette, Globe2, Play,
  CheckCircle2, Sparkles, Clock3, Star, ShieldCheck,
  Target, Laptop, ChevronRight
} from "lucide-react";

import { api, getStoredUser } from "../api";
import { ACADEMY } from "../config";
import CourseCard from "../components/CourseCard";

const categoryImages = [
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=700&q=85",
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=700&q=85",
  "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=700&q=85",
  "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=700&q=85"
];

const categoryIcons = [Code2, BriefcaseBusiness, Palette, Globe2];

const benefits = [
  {
    icon: Target,
    title: "Career-Oriented Programs",
    text: "Build practical knowledge and skills that support your academic and professional goals."
  },
  {
    icon: Users,
    title: "Experienced Faculty",
    text: "Learn with guidance from dedicated instructors throughout your educational journey."
  },
  {
    icon: Laptop,
    title: "Flexible Learning",
    text: "Access your courses and learning resources through one convenient platform."
  },
  {
    icon: Award,
    title: "Track Your Progress",
    text: "Monitor your learning activities and keep track of your achievements."
  }
];

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = getStoredUser();

  const dashboardLink = user
    ? user.role === "admin" ? "/admin" : "/dashboard"
    : "/register";

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        api("/api/courses"),
        api("/api/categories"),
        api("/api/teachers")
      ]);

      if (!active) return;

      if (results[0].status === "fulfilled") {
        setCourses(Array.isArray(results[0].value) ? results[0].value : []);
      } else {
        setError("Unable to load courses. Please check the backend connection.");
      }

      if (results[1].status === "fulfilled") {
        setCategories(Array.isArray(results[1].value) ? results[1].value : []);
      }

      if (results[2].status === "fulfilled") {
        setTeachers(Array.isArray(results[2].value) ? results[2].value : []);
      }

      setLoading(false);
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const featuredCourses = courses.slice(0, 3);
  const featuredTeachers = teachers.slice(0, 4);

  return (
    <div className="bfa-home">

      {/* HERO */}
      <section className="bfa-hero">
        <div className="bfa-hero-image" />

        <div className="bfa-hero-content">
          <div className="bfa-kicker">
            <Sparkles size={15} />
            <span>WELCOME TO {ACADEMY.name.toUpperCase()}</span>
          </div>

          <h1>
            Education That
            <br />
            <span>Moves You Forward.</span>
          </h1>

          <p>
            Discover meaningful learning opportunities, develop valuable
            skills, and take the next step toward your future.
          </p>

          <div className="bfa-hero-actions">
            <Link to="/courses" className="bfa-button bfa-button-gold">
              Explore Courses <ArrowRight size={18} />
            </Link>

            <Link to={dashboardLink} className="bfa-button bfa-button-glass">
              {user ? "Open Dashboard" : "Join the Academy"}
            </Link>
          </div>

          <div className="bfa-hero-note">
            <ShieldCheck size={17} />
            <span>A better learning experience starts here.</span>
          </div>
        </div>

        <div className="bfa-hero-floating">
          <div className="bfa-floating-icon">
            <GraduationCap size={25} />
          </div>
          <div>
            <strong>Learn. Grow. Achieve.</strong>
            <span>Your journey starts today.</span>
          </div>
        </div>

        <div className="bfa-hero-index">01 / LEARN WITHOUT LIMITS</div>
      </section>

      {/* TRUST STATS */}
      <section className="bfa-stats">
        <div className="bfa-stat">
          <BookOpen />
          <div>
            <strong>{courses.length}</strong>
            <span>Available Courses</span>
          </div>
        </div>

        <div className="bfa-stat">
          <Users />
          <div>
            <strong>{teachers.length}</strong>
            <span>Faculty Members</span>
          </div>
        </div>

        <div className="bfa-stat">
          <GraduationCap />
          <div>
            <strong>{categories.length}</strong>
            <span>Learning Categories</span>
          </div>
        </div>

        <div className="bfa-stat">
          <Award />
          <div>
            <strong>Quality</strong>
            <span>Learning Experience</span>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="bfa-intro bfa-section">
        <div className="bfa-intro-visual">
          <img
            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1000&q=85"
            alt="Students learning together"
            loading="lazy"
          />
          <div className="bfa-intro-caption">
            <GraduationCap size={27} />
            <div>
              <strong>Knowledge Creates Opportunities</strong>
              <span>Learn something valuable every day.</span>
            </div>
          </div>
        </div>

        <div className="bfa-intro-content">
          <span className="bfa-eyebrow">ABOUT OUR ACADEMY</span>
          <h2>
            Building Knowledge.
            <span> Shaping Futures.</span>
          </h2>
          <p>
            {ACADEMY.name} is committed to providing an engaging
            educational environment where learners can explore new
            subjects, strengthen their abilities, and prepare for
            future opportunities.
          </p>

          <div className="bfa-check-list">
            <div><CheckCircle2 /> Structured learning programs</div>
            <div><CheckCircle2 /> Supportive learning environment</div>
            <div><CheckCircle2 /> Dedicated academic instructors</div>
            <div><CheckCircle2 /> Progress-focused education</div>
          </div>

          <Link to="/contact" className="bfa-inline-link">
            Learn More About Us <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bfa-section">
        <div className="bfa-section-heading">
          <div>
            <span className="bfa-eyebrow">FIND YOUR INTEREST</span>
            <h2>Explore Learning Categories</h2>
            <p>Discover subjects and learning areas that match your interests.</p>
          </div>
          <Link to="/courses" className="bfa-inline-link">
            All Courses <ArrowRight size={17} />
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="bfa-category-grid">
            {categories.slice(0, 4).map((category, index) => {
              const Icon = categoryIcons[index % categoryIcons.length];

              return (
                <Link to="/courses" className="bfa-category-card" key={category}>
                  <img
                    src={categoryImages[index % categoryImages.length]}
                    alt=""
                    loading="lazy"
                  />
                  <div className="bfa-category-overlay" />
                  <div className="bfa-category-content">
                    <Icon size={25} />
                    <h3>{category}</h3>
                    <span>Explore Programs <ArrowRight size={15} /></span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="bfa-empty">
            Categories will appear here when courses are added.
          </div>
        )}
      </section>

      {/* FEATURED COURSES */}
      <section className="bfa-courses-section">
        <div className="bfa-section-heading">
          <div>
            <span className="bfa-eyebrow">START LEARNING</span>
            <h2>Explore Our Featured Courses</h2>
            <p>Find a learning opportunity and take your next step.</p>
          </div>

          <Link to="/courses" className="bfa-inline-link">
            View Course Catalog <ArrowRight size={17} />
          </Link>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="bfa-loading">
            <div className="bfa-spinner" />
            <p>Loading learning programs...</p>
          </div>
        ) : featuredCourses.length > 0 ? (
          <div className="bfa-course-grid">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="bfa-empty">
            <BookOpen size={35} />
            <h3>No Courses Available Yet</h3>
            <p>New learning programs will appear here when they are published.</p>
          </div>
        )}
      </section>

      {/* WHY US */}
      <section className="bfa-benefits-section">
        <div className="bfa-section-heading bfa-centered">
          <div>
            <span className="bfa-eyebrow">THE ACADEMY ADVANTAGE</span>
            <h2>A Learning Experience That Matters</h2>
            <p>Everything you need to make your learning journey more meaningful.</p>
          </div>
        </div>

        <div className="bfa-benefit-grid">
          {benefits.map((item, index) => {
            const Icon = item.icon;

            return (
              <article className="bfa-benefit-card" key={item.title}>
                <span className="bfa-benefit-number">0{index + 1}</span>
                <div className="bfa-benefit-icon"><Icon size={26} /></div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* LEARNING JOURNEY */}
      <section className="bfa-section bfa-journey">
        <div className="bfa-section-heading bfa-centered">
          <div>
            <span className="bfa-eyebrow">SIMPLE AND STRUCTURED</span>
            <h2>Your Learning Journey</h2>
            <p>Four simple steps to get started with your education.</p>
          </div>
        </div>

        <div className="bfa-journey-grid">
          {[
            ["01", "Discover", "Explore courses and find a program that interests you."],
            ["02", "Enroll", "Choose your course and submit your enrollment."],
            ["03", "Learn", "Access your learning journey and follow your progress."],
            ["04", "Achieve", "Complete your learning goals and celebrate your growth."]
          ].map(([number, title, text]) => (
            <article className="bfa-journey-card" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              <div className="bfa-journey-line" />
            </article>
          ))}
        </div>
      </section>

      {/* FACULTY */}
      <section className="bfa-faculty-section">
        <div className="bfa-section-heading">
          <div>
            <span className="bfa-eyebrow">MEET THE EDUCATORS</span>
            <h2>Learn With Our Faculty</h2>
            <p>Meet the instructors supporting our learning community.</p>
          </div>
        </div>

        {teachers.length > 0 ? (
          <div className="bfa-faculty-grid">
            {featuredTeachers.map((teacher) => (
              <article className="bfa-teacher-card" key={teacher.id}>
                <div className="bfa-teacher-avatar"
                  style={{ background: teacher.avatar_color || "#203451" }}>
                  {teacher.name?.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
                </div>
                <span>{teacher.subject}</span>
                <h3>{teacher.name}</h3>
                {teacher.qualification && <p>{teacher.qualification}</p>}
                {teacher.experience && (
                  <small><Clock3 size={14} /> {teacher.experience}</small>
                )}
                <div className="bfa-teacher-bio">
                  {teacher.bio || "Dedicated to helping students develop their knowledge and skills."}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bfa-empty bfa-empty-dark">
            Faculty profiles will appear here when added by the administrator.
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="bfa-cta">
        <div className="bfa-cta-decoration"><GraduationCap size={150} /></div>
        <div className="bfa-cta-content">
          <span className="bfa-eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
          <h2>Take the First Step Toward Your Future.</h2>
          <p>
            Explore our courses, discover new interests, and start building
            the knowledge that moves you forward.
          </p>
          <div className="bfa-hero-actions">
            <Link to="/courses" className="bfa-button bfa-button-gold">
              Browse Courses <ArrowRight size={18} />
            </Link>
            <Link to={dashboardLink} className="bfa-button bfa-button-glass">
              {user ? "Go to Dashboard" : "Create an Account"}
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
