import React from "react";
import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiUsers,
  FiBriefcase,
  FiMap,
  FiSettings,
  FiExternalLink,
} from "react-icons/fi";
import "./Sidebar.css";

const LINKS = [
  { to: "/admin", label: "Dashboard", icon: <FiHome size={20} />, end: true },
  { to: "/admin/users", label: "Players", icon: <FiUsers size={20} /> },
  {
    to: "/admin/managers",
    label: "Managers",
    icon: <FiBriefcase size={20} />,
  },
  { to: "/admin/venues", label: "Venues", icon: <FiMap size={20} /> },
  { to: "/admin/settings", label: "Settings", icon: <FiSettings size={20} /> },
];

function Sidebar({ onNavigate }) {
  return (
    <div className="sidebar">
      <div className="logo-container">
        <div className="logo">
          <FiMap size={32} color="#4a90e2" />
          <h2>Play Connect</h2>
        </div>
        <span className="logo-tag">Admin</span>
      </div>

      <nav className="nav-menu">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <NavLink to="/" className="nav-link sidebar-footer-link">
        <FiExternalLink size={18} />
        <span>View public site</span>
      </NavLink>
    </div>
  );
}

export default Sidebar;
