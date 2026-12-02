import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import Admin from "./pages/Admin";
import { ACADEMY } from "./config";
import { getStoredUser } from "./api";
import "./App.css";

function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem("token");
  const user = getStoredUser();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
  }
  return children;
}

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <div className="panel" style={{ textAlign: "center" }}>
                <h2>404 — Page Not Found</h2>
                <p style={{ color: "var(--muted)" }}>The page you requested does not exist.</p>
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <strong>{ACADEMY.name}</strong>
          <span>
            {ACADEMY.phone} • {ACADEMY.email} • {ACADEMY.address}
          </span>
        </div>
      </footer>
    </div>
  );
}
