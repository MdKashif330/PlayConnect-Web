import React, { useEffect } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "../contexts/ThemeContext";
import "./PublicLayout.css";

const PublicLayout = () => {
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    document.body.classList.remove("role-user", "role-manager", "role-admin");
    document.body.classList.add("role-public");
    return () => document.body.classList.remove("role-public");
  }, []);

  return (
    <div className="public">
      <header className="public-header">
        <div className="public-header-inner">
          <Link to="/" className="public-brand">
            <span className="public-brand-mark">PC</span>
            <span>
              Play<strong>Connect</strong>
            </span>
          </Link>

          <nav className="public-nav">
            <NavLink to="/venues">Venues</NavLink>
            <NavLink to="/events">Events</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/faqs">FAQs</NavLink>
          </nav>

          <div className="public-actions">
            <button
              type="button"
              className="public-icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? <FiSun /> : <FiMoon />}
            </button>
            <Link to="/login" className="btn btn-outline btn-sm">
              Log in
            </Link>
            <Link to="/register" className="btn btn-role btn-sm">
              Sign up
            </Link>
          </div>
        </div>
      </header>

      <main className="public-main">
        <Outlet />
      </main>

      <footer className="public-footer">
        <div className="container public-footer-inner">
          <div>
            <strong>PlayConnect</strong>
            <p>Book sports venues near you, or manage your own.</p>
          </div>
          <div className="public-footer-links">
            <Link to="/venues">Browse venues</Link>
            <Link to="/events">Events</Link>
            <Link to="/register">Become a manager</Link>
            <Link to="/faqs">Help</Link>
          </div>
        </div>
        <p className="public-footer-legal">
          © {new Date().getFullYear()} PlayConnect. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default PublicLayout;
