import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  FiCalendar,
  FiChevronDown,
  FiHeart,
  FiHelpCircle,
  FiHome,
  FiInfo,
  FiLogOut,
  FiMapPin,
  FiMenu,
  FiMessageSquare,
  FiMoon,
  FiRotateCcw,
  FiSettings,
  FiSun,
  FiUmbrella,
  FiUser,
  FiX,
  FiZap,
} from "react-icons/fi";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { getImageUrl } from "../config";
import { initials } from "../utils/format";
import "./PortalLayout.css";

const USER_NAV = [
  { to: "/", label: "Home", icon: <FiHome />, end: true },
  { to: "/venues", label: "Venues", icon: <FiMapPin /> },
  { to: "/bookings", label: "My Bookings", icon: <FiCalendar /> },
  { to: "/events", label: "Events", icon: <FiZap /> },
  { to: "/favorites", label: "Favorites", icon: <FiHeart /> },
  { to: "/assistant", label: "Assistant", icon: <FiMessageSquare /> },
  { to: "/refunds", label: "Refunds", icon: <FiRotateCcw /> },
];

const MANAGER_NAV = [
  { to: "/manager", label: "Dashboard", icon: <FiHome />, end: true },
  { to: "/manager/bookings", label: "Bookings", icon: <FiCalendar /> },
  { to: "/manager/venues", label: "Venues", icon: <FiMapPin /> },
  { to: "/manager/events", label: "Events", icon: <FiZap /> },
  { to: "/manager/vacations", label: "Vacations", icon: <FiUmbrella /> },
  { to: "/manager/refunds", label: "Refunds", icon: <FiRotateCcw /> },
];

const PortalLayout = ({ role }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const [navOpen, setNavOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const nav = role === "manager" ? MANAGER_NAV : USER_NAV;
  const homePath = role === "manager" ? "/manager" : "/";

  useEffect(() => {
    document.body.classList.remove("role-user", "role-manager", "role-admin", "role-public");
    document.body.classList.add(`role-${role}`);
  }, [role]);

  useEffect(() => {
    setNavOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  const avatar = user?.profileImage ? getImageUrl(user.profileImage) : null;

  return (
    <div className="portal">
      <header className="portal-header">
        <div className="portal-header-inner">
          <button
            type="button"
            className="portal-burger"
            onClick={() => setNavOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {navOpen ? <FiMenu /> : <FiMenu />}
          </button>

          <Link to={homePath} className="portal-brand">
            <span className="portal-brand-mark">PC</span>
            <span className="portal-brand-text">
              Play<strong>Connect</strong>
            </span>
          </Link>

          <nav className="portal-nav-desktop">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `portal-nav-link ${isActive ? "active" : ""}`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="portal-header-right">
            <button
              type="button"
              className="portal-icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              title={theme === "dark" ? "Switch to light" : "Switch to dark"}
            >
              {theme === "dark" ? <FiSun /> : <FiMoon />}
            </button>

            <div className="portal-account">
              <button
                type="button"
                className="portal-account-btn"
                onClick={() => setMenuOpen((v) => !v)}
              >
                {avatar ? (
                  <img src={avatar} alt="" className="portal-avatar" />
                ) : (
                  <span className="portal-avatar portal-avatar-text">
                    {initials(user?.name)}
                  </span>
                )}
                <span className="portal-account-name">{user?.name}</span>
                <FiChevronDown />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="portal-menu-backdrop"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="portal-menu">
                    <div className="portal-menu-head">
                      <strong>{user?.name}</strong>
                      <span>{user?.email}</span>
                      <span className="badge badge-role">
                        {role === "manager" ? "Venue Manager" : "Player"}
                      </span>
                    </div>
                    <Link to="/profile">
                      <FiUser /> My profile
                    </Link>
                    <Link to="/settings">
                      <FiSettings /> Settings
                    </Link>
                    <Link to="/about">
                      <FiInfo /> About us
                    </Link>
                    <Link to="/faqs">
                      <FiHelpCircle /> FAQs
                    </Link>
                    <button type="button" onClick={logout} className="danger">
                      <FiLogOut /> Log out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {navOpen && (
        <div className="portal-drawer-backdrop" onClick={() => setNavOpen(false)} />
      )}

      <aside className={`portal-drawer ${navOpen ? "open" : ""}`}>
        <div className="portal-drawer-head">
          <span>Menu</span>
          <button type="button" onClick={() => setNavOpen(false)}>
            <FiX />
          </button>
        </div>
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `portal-drawer-link ${isActive ? "active" : ""}`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
        <div className="divider" />
        <NavLink to="/profile" className="portal-drawer-link">
          <FiUser />
          <span>My profile</span>
        </NavLink>
        <NavLink to="/settings" className="portal-drawer-link">
          <FiSettings />
          <span>Settings</span>
        </NavLink>
      </aside>

      <main className="portal-main">
        <div className="container">
          <Outlet />
        </div>
      </main>

      <nav className="portal-tabbar">
        {nav.slice(0, 5).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `portal-tab ${isActive ? "active" : ""}`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default PortalLayout;
