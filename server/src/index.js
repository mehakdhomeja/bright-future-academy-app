
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { connectDatabase } from "./db.js";

import {
  User,
  Teacher,
  Course,
  Enrollment,
  Bookmark,
  Review,
  Contact,
} from "./models/schemas.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV !== "production"
    ? "local-development-secret"
    : undefined);

if (!SECRET) {
  throw new Error(
    "JWT_SECRET is missing in environment variables."
  );
}

app.use(cors());
app.use(express.json());

/* ---------- Database Connection Middleware ---------- */

app.use(async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    console.error("Database connection error:", err);

    res.status(503).json({
      error: "Database connection failed. Please try again later.",
    });
  }
});

/* ---------- Middleware ---------- */

const requireAuth = (req, res, next) => {
  const token = (req.headers.authorization || "").replace(
    "Bearer ",
    ""
  );

  if (!token) {
    return res.status(401).json({
      error: "Authentication required. Please log in.",
    });
  }

  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({
      error: "Session expired. Please log in again.",
    });
  }
};

const optionalAuth = (req, _res, next) => {
  const token = (req.headers.authorization || "").replace(
    "Bearer ",
    ""
  );

  if (token) {
    try {
      req.user = jwt.verify(token, SECRET);
    } catch {
      req.user = null;
    }
  }

  next();
};

const requireAdmin = (req, res, next) => {
  requireAuth(req, res, () => {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        error: "Admin privileges required.",
      });
    }

    next();
  });
};

async function attachCourseMetrics(courses) {
  const [reviews, enrollments] = await Promise.all([
    Review.find().lean(),
    Enrollment.find({ status: "approved" }).lean(),
  ]);

  return courses.map((c) => {
    const obj = c.toJSON
      ? c.toJSON()
      : { ...c, id: c._id.toString() };

    const courseReviews = reviews.filter(
      (r) => r.course_id.toString() === obj.id
    );

    const review_count = courseReviews.length;

    const avg_rating =
      review_count > 0
        ? (
            courseReviews.reduce((sum, r) => sum + r.rating, 0) /
            review_count
          ).toFixed(1)
        : 0;

    const enrolled_count = enrollments.filter(
      (e) => e.course_id.toString() === obj.id
    ).length;

    return {
      ...obj,
      avg_rating,
      review_count,
      enrolled_count,
    };
  });
}

/* ---------- Health Check ---------- */

app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    service: "Bright Future Academy MongoDB API",
  });
});

/* ---------- Auth Routes ---------- */

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, phone = "" } = req.body;

    if (
      !name ||
      !email ||
      !email.includes("@") ||
      !password ||
      password.length < 6
    ) {
      return res.status(400).json({
        error:
          "Name, valid email, and a password of at least 6 characters are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({
      email: normalizedEmail,
    });

    if (existing) {
      return res.status(409).json({
        error: "An account with this email already exists.",
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const created = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password_hash,
      role: "student",
      phone: phone.trim(),
    });

    const user = created.toJSON();
    delete user.password_hash;

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      SECRET,
      { expiresIn: "12h" }
    );

    res.status(201).json({ token, user });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Registration failed. Please try again.",
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required.",
      });
    }

    const userDoc = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!userDoc) {
      return res.status(401).json({
        error: "Invalid email or password.",
      });
    }

    const valid = await bcrypt.compare(
      password,
      userDoc.password_hash
    );

    if (!valid) {
      return res.status(401).json({
        error: "Invalid email or password.",
      });
    }

    const user = userDoc.toJSON();
    delete user.password_hash;

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      SECRET,
      { expiresIn: "12h" }
    );

    res.json({ token, user });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Login failed. Please check server connection.",
    });
  }
});

app.get("/api/auth/me", requireAuth, async (req, res) => {
  try {
    const userDoc = await User.findById(req.user.id).select(
      "-password_hash"
    );

    if (!userDoc) {
      return res.status(404).json({
        error: "User not found.",
      });
    }

    res.json(userDoc.toJSON());
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load profile.",
    });
  }
});

app.put("/api/auth/profile", requireAuth, async (req, res) => {
  try {
    const { name, phone = "", bio = "" } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        error: "Full name cannot be empty.",
      });
    }

    const updated = await User.findByIdAndUpdate(
      req.user.id,
      {
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
      },
      { new: true }
    ).select("-password_hash");

    res.json(updated.toJSON());
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to update profile.",
    });
  }
});

/* ---------- Public Courses & Teachers ---------- */

app.get("/api/courses", async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      level = "",
    } = req.query;

    const query = {};

    if (category.trim()) query.category = category.trim();
    if (level.trim()) query.level = level.trim();

    if (search.trim()) {
      const rx = new RegExp(search.trim(), "i");

      query.$or = [
        { title: rx },
        { description: rx },
        { teacher: rx },
      ];
    }

    const courses = await Course.find(query).sort({
      created_at: -1,
    });

    const enriched = await attachCourseMetrics(courses);

    res.json(enriched);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to fetch courses.",
    });
  }
});

app.get("/api/categories", async (_req, res) => {
  try {
    const categories = await Course.distinct("category");
    res.json(categories.sort());
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to fetch categories.",
    });
  }
});

app.get("/api/courses/:id", async (req, res) => {
  try {
    const courseDoc = await Course.findById(req.params.id);

    if (!courseDoc) {
      return res.status(404).json({
        error: "Course not found.",
      });
    }

    const [enriched] = await attachCourseMetrics([courseDoc]);

    const reviews = await Review.find({
      course_id: req.params.id,
    }).sort({ created_at: -1 });

    res.json({
      ...enriched,
      reviews: reviews.map((r) => r.toJSON()),
    });
  } catch (err) {
    console.error(err);

    res.status(404).json({
      error: "Course not found.",
    });
  }
});

app.get("/api/teachers", async (_req, res) => {
  try {
    const teachers = await Teacher.find().sort({
      created_at: 1,
    });

    res.json(teachers.map((t) => t.toJSON()));
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load teachers.",
    });
  }
});

/* ---------- Student Enrollments, Progress, Bookmarks & Reviews ---------- */

app.post("/api/enrollments", optionalAuth, async (req, res) => {
  try {
    const {
      name,
      email,
      phone = "",
      course_id,
      message = "",
    } = req.body;

    const studentName = req.user ? req.user.name : name;
    const studentEmail = req.user ? req.user.email : email;

    if (
      !studentName ||
      !studentEmail ||
      !studentEmail.includes("@") ||
      !course_id
    ) {
      return res.status(400).json({
        error:
          "Valid name, email, and course selection are required.",
      });
    }

    if (req.user) {
      const dup = await Enrollment.findOne({
        user_id: req.user.id,
        course_id,
      });

      if (dup) {
        return res.status(409).json({
          error:
            "You have already applied or enrolled in this course.",
        });
      }
    }

    const created = await Enrollment.create({
      user_id: req.user ? req.user.id : null,
      student_name: studentName.trim(),
      student_email: studentEmail.trim(),
      phone: phone.trim(),
      course_id,
      message: message.trim(),
    });

    res.status(201).json(created.toJSON());
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to submit enrollment application.",
    });
  }
});

app.get("/api/student/dashboard", requireAuth, async (req, res) => {
  try {
    const enrollmentDocs = await Enrollment.find({
      $or: [
        { user_id: req.user.id },
        { student_email: req.user.email },
      ],
    })
      .populate("course_id")
      .sort({ created_at: -1 });

    const enrollments = enrollmentDocs
      .filter((e) => e.course_id)
      .map((e) => {
        const obj = e.toJSON();
        const c = e.course_id;

        return {
          ...obj,
          course_id: c._id.toString(),
          course_title: c.title,
          category: c.category,
          fee: c.fee,
          duration: c.duration,
          teacher: c.teacher,
          level: c.level,
          schedule: c.schedule,
          syllabus: c.syllabus,
        };
      });

    const bookmarkDocs = await Bookmark.find({
      user_id: req.user.id,
    })
      .populate("course_id")
      .sort({ created_at: -1 });

    const bookmarkedCourses = bookmarkDocs
      .filter((b) => b.course_id)
      .map((b) => b.course_id);

    const bookmarks = await attachCourseMetrics(
      bookmarkedCourses
    );

    const approved = enrollments.filter(
      (e) => e.status === "approved"
    ).length;

    const pending = enrollments.filter(
      (e) => e.status === "pending"
    ).length;

    res.json({
      stats: {
        totalEnrolled: enrollments.length,
        approved,
        pending,
        savedCourses: bookmarks.length,
      },
      enrollments,
      bookmarks,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load student dashboard.",
    });
  }
});

app.patch(
  "/api/student/enrollments/:id/progress",
  requireAuth,
  async (req, res) => {
    try {
      const { completed_lessons } = req.body;

      if (!Array.isArray(completed_lessons)) {
        return res.status(400).json({
          error: "completed_lessons must be an array.",
        });
      }

      const updated = await Enrollment.findOneAndUpdate(
        {
          _id: req.params.id,
          $or: [
            { user_id: req.user.id },
            { student_email: req.user.email },
          ],
        },
        { completed_lessons },
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({
          error: "Enrollment record not found.",
        });
      }

      res.json(updated.toJSON());
    } catch (err) {
      console.error(err);

      res.status(500).json({
        error: "Failed to update lesson progress.",
      });
    }
  }
);

app.post(
  "/api/student/bookmarks/:courseId",
  requireAuth,
  async (req, res) => {
    try {
      const existing = await Bookmark.findOne({
        user_id: req.user.id,
        course_id: req.params.courseId,
      });

      if (existing) {
        await Bookmark.deleteOne({
          _id: existing._id,
        });

        return res.json({ bookmarked: false });
      }

      await Bookmark.create({
        user_id: req.user.id,
        course_id: req.params.courseId,
      });

      return res.json({ bookmarked: true });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        error: "Failed to toggle bookmark.",
      });
    }
  }
);

app.post(
  "/api/courses/:id/reviews",
  requireAuth,
  async (req, res) => {
    try {
      const rating = Number(req.body.rating);
      const comment = (req.body.comment || "").trim();

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({
          error: "Rating must be between 1 and 5.",
        });
      }

      const review = await Review.findOneAndUpdate(
        {
          course_id: req.params.id,
          user_id: req.user.id,
        },
        {
          user_name: req.user.name,
          rating,
          comment,
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        }
      );

      res.status(201).json(review.toJSON());
    } catch (err) {
      console.error(err);

      res.status(500).json({
        error: "Failed to submit review.",
      });
    }
  }
);

/* ---------- Contact Form ---------- */

app.post("/api/contact", async (req, res) => {
  try {
    const {
      name,
      email,
      subject = "General Inquiry",
      message,
    } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        error: "Name, email, and message are required.",
      });
    }

    await Contact.create({
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });

    res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to send message.",
    });
  }
});

/* ---------- Admin Dashboard Routes ---------- */

app.get("/api/admin/stats", requireAdmin, async (_req, res) => {
  try {
    const [
      courses,
      students,
      enrollments,
      pending,
      messages,
      approvedEnrollments,
      allCourses,
    ] = await Promise.all([
      Course.countDocuments(),
      User.countDocuments({ role: "student" }),
      Enrollment.countDocuments(),
      Enrollment.countDocuments({ status: "pending" }),
      Contact.countDocuments(),
      Enrollment.find({ status: "approved" }).populate("course_id"),
      Course.find().lean(),
    ]);

    const revenue = approvedEnrollments.reduce(
      (sum, e) =>
        sum + (e.course_id ? Number(e.course_id.fee || 0) : 0),
      0
    );

    const allEnr = await Enrollment.find()
      .populate("course_id")
      .lean();

    const catMap = {};

    for (const c of allCourses) {
      catMap[c.category] = 0;
    }

    for (const e of allEnr) {
      if (e.course_id?.category) {
        catMap[e.course_id.category] =
          (catMap[e.course_id.category] || 0) + 1;
      }
    }

    const categoryBreakdown = Object.entries(catMap)
      .map(([category, count]) => ({
        category,
        enrollments: count,
      }))
      .sort((a, b) => b.enrollments - a.enrollments);

    res.json({
      courses,
      students,
      enrollments,
      pending,
      messages,
      revenue,
      categoryBreakdown,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load admin statistics.",
    });
  }
});

app.get("/api/admin/enrollments", requireAdmin, async (_req, res) => {
  try {
    const list = await Enrollment.find()
      .populate("course_id")
      .sort({ created_at: -1 });

    res.json(
      list.map((e) => {
        const obj = e.toJSON();

        return {
          ...obj,
          course_title: e.course_id?.title || "-",
          fee: e.course_id?.fee || 0,
        };
      })
    );
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load enrollments.",
    });
  }
});

app.patch(
  "/api/admin/enrollments/:id",
  requireAdmin,
  async (req, res) => {
    try {
      const { status } = req.body;

      if (!["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({
          error: "Invalid enrollment status.",
        });
      }

      await Enrollment.findByIdAndUpdate(
        req.params.id,
        { status }
      );

      res.json({ ok: true });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        error: "Failed to update enrollment status.",
      });
    }
  }
);

app.delete(
  "/api/admin/enrollments/:id",
  requireAdmin,
  async (req, res) => {
    try {
      await Enrollment.findByIdAndDelete(req.params.id);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        error: "Failed to delete enrollment.",
      });
    }
  }
);

app.get("/api/admin/students", requireAdmin, async (_req, res) => {
  try {
    const [studentDocs, enrollments] = await Promise.all([
      User.find({ role: "student" })
        .select("-password_hash")
        .sort({ created_at: -1 }),
      Enrollment.find().lean(),
    ]);

    res.json(
      studentDocs.map((s) => {
        const obj = s.toJSON();

        const total_courses = enrollments.filter(
          (e) =>
            e.user_id &&
            e.user_id.toString() === obj.id
        ).length;

        return { ...obj, total_courses };
      })
    );
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load students.",
    });
  }
});

app.get("/api/admin/contacts", requireAdmin, async (_req, res) => {
  try {
    const list = await Contact.find().sort({
      created_at: -1,
    });

    res.json(list.map((c) => c.toJSON()));
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to load contact messages.",
    });
  }
});

app.delete(
  "/api/admin/contacts/:id",
  requireAdmin,
  async (req, res) => {
    try {
      await Contact.findByIdAndDelete(req.params.id);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        error: "Failed to delete message.",
      });
    }
  }
);

/* ---------- Admin Course & Teacher Management ---------- */

app.post("/api/courses", requireAdmin, async (req, res) => {
  try {
    const {
      title,
      category,
      description = "",
      fee = 0,
      duration = "",
      schedule = "Mon - Wed - Fri",
      teacher = "",
      level = "Beginner",
      seats = 30,
      syllabus = [],
    } = req.body;

    if (!title || !category) {
      return res.status(400).json({
        error: "Course title and category are required.",
      });
    }

    const cleanSyllabus = Array.isArray(syllabus)
      ? syllabus.filter(Boolean)
      : String(syllabus)
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

    const created = await Course.create({
      title: title.trim(),
      category: category.trim(),
      description,
      fee: Number(fee),
      duration,
      schedule,
      teacher,
      level,
      seats: Number(seats),
      syllabus: cleanSyllabus,
    });

    res.status(201).json(created.toJSON());
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to create course.",
    });
  }
});

app.put("/api/courses/:id", requireAdmin, async (req, res) => {
  try {
    const {
      title,
      category,
      description = "",
      fee = 0,
      duration = "",
      schedule = "Mon - Wed - Fri",
      teacher = "",
      level = "Beginner",
      seats = 30,
      syllabus = [],
    } = req.body;

    if (!title || !category) {
      return res.status(400).json({
        error: "Course title and category are required.",
      });
    }

    const cleanSyllabus = Array.isArray(syllabus)
      ? syllabus.filter(Boolean)
      : String(syllabus)
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

    const updated = await Course.findByIdAndUpdate(
      req.params.id,
      {
        title: title.trim(),
        category: category.trim(),
        description,
        fee: Number(fee),
        duration,
        schedule,
        teacher,
        level,
        seats: Number(seats),
        syllabus: cleanSyllabus,
      },
      { new: true }
    );

    res.json(updated.toJSON());
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to update course.",
    });
  }
});

app.delete("/api/courses/:id", requireAdmin, async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to delete course.",
    });
  }
});

app.post("/api/teachers", requireAdmin, async (req, res) => {
  try {
    const {
      name,
      subject,
      qualification = "",
      experience = "",
      bio = "",
      avatar_color = "#1e3a8a",
    } = req.body;

    if (!name || !subject) {
      return res.status(400).json({
        error: "Teacher name and subject are required.",
      });
    }

    const created = await Teacher.create({
      name: name.trim(),
      subject: subject.trim(),
      qualification,
      experience,
      bio,
      avatar_color,
    });

    res.status(201).json(created.toJSON());
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to add teacher.",
    });
  }
});

app.delete("/api/teachers/:id", requireAdmin, async (req, res) => {
  try {
    await Teacher.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to delete teacher.",
    });
  }
});

/* ---------- Boot ---------- */

if (process.env.NODE_ENV !== "production") {
  connectDatabase()
    .then(() => {
      app.listen(PORT, () => {
        console.log(
          `MongoDB connected & Academy API running at http://localhost:${PORT}`
        );
      });
    })
    .catch((err) => {
      console.error("MongoDB connection failed:", err.message);
      process.exit(1);
    });
}

export default app;
