import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { GraduationCap, LayoutDashboard, LogOut, UserCircle } from "lucide-react";
import { ACADEMY } from "../config";
import { clearAuthSession, getStoredUser } from "../api";

export default function Navbar() {
  useLocation();
  const navigate = useNavigate();
  const user = getStoredUser();

  const logout = () => {
    clearAuthSession();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <GraduationCap size={20} />
          </span>
          <span>{ACADEMY.name}</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Home
          </NavLink>
          <NavLink to="/courses" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Courses
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Contact
          </NavLink>

          {user ? (
            <>
              <NavLink
                to={user.role === "admin" ? "/admin" : "/dashboard"}
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <LayoutDashboard size={16} />
                  {user.role === "admin" ? "Admin Dashboard" : "Student Dashboard"}
                </span>
              </NavLink>
              <button onClick={logout} className="btn btn-secondary btn-sm">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                <UserCircle size={16} /> Sign In
              </Link>
              <Link to="/register" className="btn btn-sm">
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
