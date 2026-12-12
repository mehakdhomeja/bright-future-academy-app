
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import {
  User,
  Teacher,
  Course,
  Enrollment,
  Bookmark,
  Review,
} from "./models/schemas.js";

/* ---------- Environment Configuration ---------- */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

const MONGODB_URI = process.env.MONGODB_URI;

let connectionPromise = null;
let seedPromise = null;

/* ---------- MongoDB Connection ---------- */

async function connectMongoDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is missing. Check server/.env"
    );
  }

  if (!MONGODB_URI.startsWith("mongodb+srv://")) {
    throw new Error(
      "Invalid MongoDB Atlas URI. Expected mongodb+srv://"
    );
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  await connectionPromise;

  console.log("MongoDB Atlas connected successfully.");
}

/* ---------- Seed Database ---------- */

async function seedDatabase() {
  /* ---------- Seed Admin & Demo Student ---------- */

  const userCount = await User.countDocuments();

  if (userCount === 0) {
    const adminEmail =
      process.env.ADMIN_EMAIL || "admin@brightfuture.edu";

    const adminPass =
      process.env.ADMIN_PASS || "admin123";

    const adminHash = await bcrypt.hash(adminPass, 10);
    const studentHash = await bcrypt.hash("student123", 10);

    await User.create([
      {
        name: "Academy Admin",
        email: adminEmail,
        password_hash: adminHash,
        role: "admin",
        phone: "+92 300 1112233",
        bio: "Academy Administrator & Academic Director",
      },
      {
        name: "Ayesha Khan",
        email: "student@brightfuture.edu",
        password_hash: studentHash,
        role: "student",
        phone: "+92 301 9876543",
        bio: "Computer Science undergraduate passionate about full-stack engineering.",
      },
    ]);

    console.log("Admin and demo student created.");
  }

  /* ---------- Seed Teachers ---------- */

  const teacherCount = await Teacher.countDocuments();

  if (teacherCount === 0) {
    await Teacher.insertMany([
      {
        name: "Sir Ahmed Raza",
        subject: "Full-Stack Web Engineering",
        qualification: "MS Computer Science",
        experience: "8+ Years",
        bio: "Senior software engineer and educator specializing in React, Node.js, and MongoDB architectures.",
        avatar_color: "#1e3a8a",
      },
      {
        name: "Miss Sara Malik",
        subject: "Python & Applied AI",
        qualification: "MS Data Science",
        experience: "6+ Years",
        bio: "Passionate about teaching clean Python programming, data pipelines, and beginner-friendly automation.",
        avatar_color: "#0f766e",
      },
      {
        name: "Sir Bilal Siddiqui",
        subject: "Physics & Chemistry",
        qualification: "MPhil Physics",
        experience: "10+ Years",
        bio: "Builds deep conceptual clarity for Matric and Intermediate board examinations through practical demonstrations.",
        avatar_color: "#4338ca",
      },
      {
        name: "Miss Hina Qureshi",
        subject: "Mathematics & English",
        qualification: "MA English & MSc Math",
        experience: "7+ Years",
        bio: "Helps students master analytical problem solving, IELTS preparation, and fluent academic communication.",
        avatar_color: "#b45309",
      },
    ]);

    console.log("Teachers created.");
  }

  /* ---------- Seed Courses ---------- */

  const courseCount = await Course.countDocuments();

  if (courseCount === 0) {
    const createdCourses = await Course.insertMany([
      {
        title: "Full-Stack Web Development with React & MongoDB",
        category: "Computer Science",
        description:
          "Master modern HTML5, CSS3, JavaScript ES6+, React components, Express REST APIs, and MongoDB document modeling.",
        fee: 15000,
        duration: "3 Months",
        schedule: "Mon, Wed, Fri (4:00 PM - 6:00 PM)",
        teacher: "Sir Ahmed Raza",
        level: "Intermediate",
        seats: 25,
        syllabus: [
          "Module 1: Modern HTML5, CSS Grid & Responsive UI",
          "Module 2: JavaScript ES6+, Async/Await & Fetch API",
          "Module 3: React Hooks, Routing & State Management",
          "Module 4: Node.js, Express REST APIs & JWT Auth",
          "Module 5: MongoDB Schema Design & Deployment",
        ],
      },
      {
        title: "Python Programming & Data Analytics",
        category: "Computer Science",
        description:
          "Learn Python from scratch, covering data structures, file automation, Pandas data analysis, and real-world mini projects.",
        fee: 12000,
        duration: "2 Months",
        schedule: "Tue, Thu, Sat (3:00 PM - 5:00 PM)",
        teacher: "Miss Sara Malik",
        level: "Beginner",
        seats: 30,
        syllabus: [
          "Module 1: Python Syntax, Loops & Functions",
          "Module 2: Lists, Dictionaries & Object-Oriented Python",
          "Module 3: Working with APIs, JSON & CSV Files",
          "Module 4: Data Analysis with NumPy & Pandas",
        ],
      },
      {
        title: "Matric Science (Physics & Chemistry)",
        category: "School Academics",
        description:
          "Comprehensive board exam preparation with chapter-wise concept clarity, numerical workshops, and weekly mock tests.",
        fee: 5000,
        duration: "6 Months",
        schedule: "Mon to Fri (2:00 PM - 3:30 PM)",
        teacher: "Sir Bilal Siddiqui",
        level: "Beginner",
        seats: 40,
        syllabus: [
          "Module 1: Mechanics, Waves & Optics Fundamentals",
          "Module 2: Electricity, Magnetism & Electronics",
          "Module 3: Atomic Structure & Chemical Bonding",
          "Module 4: Organic Chemistry & Past Paper Practice",
        ],
      },
      {
        title: "Intermediate Mathematics (Calculus & Algebra)",
        category: "School Academics",
        description:
          "Step-by-step mastery of FSc/ICS Mathematics including functions, limits, differentiation, integration, and analytical geometry.",
        fee: 6000,
        duration: "6 Months",
        schedule: "Mon to Fri (3:30 PM - 5:00 PM)",
        teacher: "Miss Hina Qureshi",
        level: "Intermediate",
        seats: 35,
        syllabus: [
          "Module 1: Functions, Limits & Continuity",
          "Module 2: Differentiation & Applications",
          "Module 3: Integration Techniques",
          "Module 4: Conic Sections & Vector Algebra",
        ],
      },
      {
        title: "Spoken English & Professional Communication",
        category: "Languages",
        description:
          "Build fluency, public speaking confidence, interview readiness, and practical grammar through daily interactive sessions.",
        fee: 4500,
        duration: "2 Months",
        schedule: "Tue, Thu, Sat (5:00 PM - 6:30 PM)",
        teacher: "Miss Hina Qureshi",
        level: "Beginner",
        seats: 25,
        syllabus: [
          "Module 1: Everyday Fluency & Pronunciation",
          "Module 2: Practical Grammar & Vocabulary Building",
          "Module 3: Group Discussions & Presentations",
          "Module 4: Job & University Interview Preparation",
        ],
      },
      {
        title: "IELTS Academic & General Preparation",
        category: "Languages",
        description:
          "Targeted band-score coaching across Listening, Reading, Writing, and Speaking with timed full-length mock evaluations.",
        fee: 9500,
        duration: "3 Months",
        schedule: "Mon, Wed, Fri (6:00 PM - 7:30 PM)",
        teacher: "Sir Ahmed Raza",
        level: "Advanced",
        seats: 20,
        syllabus: [
          "Module 1: Listening Strategies & Note Completion",
          "Module 2: Skimming, Scanning & True/False/Not Given",
          "Module 3: Academic Task 1 Graphs & Task 2 Essays",
          "Module 4: 1-on-1 Speaking Mock Interviews",
        ],
      },
    ]);

    console.log("Courses created.");

    /* ---------- Demo Student Data ---------- */

    const demoStudent = await User.findOne({
      email: "student@brightfuture.edu",
    });

    if (demoStudent && createdCourses.length >= 2) {
      await Enrollment.create([
        {
          user_id: demoStudent._id,
          student_name: demoStudent.name,
          student_email: demoStudent.email,
          phone: demoStudent.phone,
          course_id: createdCourses[0]._id,
          message: "Excited to build full-stack web apps!",
          status: "approved",
          completed_lessons: [0, 1],
        },
        {
          user_id: demoStudent._id,
          student_name: demoStudent.name,
          student_email: demoStudent.email,
          phone: demoStudent.phone,
          course_id: createdCourses[1]._id,
          message: "Looking forward to Python analytics.",
          status: "pending",
          completed_lessons: [],
        },
      ]);

      await Bookmark.create({
        user_id: demoStudent._id,
        course_id: createdCourses[1]._id,
      });

      await Review.create({
        course_id: createdCourses[0]._id,
        user_id: demoStudent._id,
        user_name: demoStudent.name,
        rating: 5,
        comment:
          "Very well-structured curriculum with practical MongoDB and React labs!",
      });

      console.log("Demo student data created.");
    }
  }
}

/* ---------- Main Database Function ---------- */

export async function connectDatabase() {
  await connectMongoDB();

  if (!seedPromise) {
    seedPromise = seedDatabase().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }

  await seedPromise;

  return mongoose.connection;
}
