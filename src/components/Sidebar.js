import React from "react";
import { NavLink } from "react-router-dom";
import { FiHome, FiUsers, FiMap, FiSettings, FiUser } from "react-icons/fi";
import "./Sidebar.css";

function Sidebar() {
  return (
    <div className="sidebar">
      <div className="logo-container">
        <div className="logo">
          <FiMap size={32} color="#4a90e2" />
          <h2>Play Connect</h2>
        </div>
      </div>

      <nav className="nav-menu">
        <NavLink
          to="/"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <FiHome size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/users"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <FiUsers size={20} />
          <span>Users</span>
        </NavLink>

        <NavLink
          to="/managers"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <FiMap size={20} />
          <span>Managers</span>
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <FiSettings size={20} />
          <span>Settings</span>
        </NavLink>
      </nav>
    </div>
  );
}

export default Sidebar;
