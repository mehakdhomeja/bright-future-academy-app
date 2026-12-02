# Bright Future Academy — Full-Stack LMS & Academy Portal (React + Express + MongoDB)

A modern full-stack Academy & Learning Management Portal built with **React**, **Express.js**, and **MongoDB (`mongoose`)**.

## Key Features
- **MongoDB Database (`mongoose`)**: Clean Mongoose schemas for `User`, `Teacher`, `Course`, `Enrollment`, `Bookmark`, `Review`, and `Contact` with automatic initial seeding.
- **Role-Based Authentication (JWT + bcryptjs)**:
  - **Students** can register, log in, enroll in courses, bookmark favorites, check off completed syllabus modules with live progress bars, rate & review courses, and manage their **Student Dashboard**.
  - **Admins** have a full **Admin Dashboard** with revenue & enrollment analytics, Course CRUD + syllabus builder, Enrollment approvals, Faculty management, Student directory, and Contact inbox.
- **100% English Interface & Content**: All UI labels, messages, and seeded data are in clear, professional English.

## Quick Setup
1. **MongoDB Connection (`server/.env`)**:
   - Copy `server/.env.example` to `server/.env`.
   - Set `MONGODB_URI` to either:
     - **MongoDB Atlas (Free Cloud — Recommended)**: `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/academy_db?retryWrites=true&w=majority`
     - **Local MongoDB**: `mongodb://127.0.0.1:27017/academy_db`
2. **Frontend Env (`client/.env`)**:
   - Copy `client/.env.example` to `client/.env` (`VITE_API_URL=http://localhost:5000`).
3. **Run in VS Code**:
   - Terminal 1: `cd server && npm install && npm run dev`
   - Terminal 2: `cd client && npm install && npm run dev`
   - Open `http://localhost:5173`

## Demo Credentials
- **Admin Account**: `admin@brightfuture.edu` / `admin123`
- **Student Account**: `student@brightfuture.edu` / `student123`
