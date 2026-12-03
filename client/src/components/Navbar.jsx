
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  GraduationCap, Menu, X, LayoutDashboard,
  LogOut, UserCircle, ChevronDown
} from "lucide-react";

import { getStoredUser, clearAuthSession } from "../api";
import { ACADEMY } from "../config";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const user = getStoredUser();

  const closeMenu = () => setMenuOpen(false);

  const logout = () => {
    clearAuthSession();
    closeMenu();
    navigate("/");
  };

  const dashboardLink = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <header className="bfa-navbar">
      <div className="bfa-nav-inner">

        <Link to="/" className="bfa-brand" onClick={closeMenu}>
          <span className="bfa-brand-mark">
            <GraduationCap size={25} />
          </span>

          <span className="bfa-brand-copy">
            <strong>{ACADEMY.name}</strong>
            <small>LEARN • GROW • ACHIEVE</small>
          </span>
        </Link>

        <button
          className="bfa-mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={`bfa-nav-links ${menuOpen ? "bfa-nav-open" : ""}`}>
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/courses" onClick={closeMenu}>Courses</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>

          {user ? (
            <>
              <Link to={dashboardLink} className="bfa-nav-dashboard" onClick={closeMenu}>
                <LayoutDashboard size={16} />
                Dashboard
              </Link>

              <button className="bfa-nav-login" onClick={logout}>
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="bfa-nav-login" onClick={closeMenu}>
                <UserCircle size={17} />
                Sign In
              </Link>

              <Link to="/register" className="bfa-nav-register" onClick={closeMenu}>
                Get Started <ChevronDown size={15} />
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
