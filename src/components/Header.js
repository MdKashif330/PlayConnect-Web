import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiBell, FiUser, FiLogOut, FiSettings, FiMenu } from "react-icons/fi";
import { useAdmin } from "../contexts/AdminContext";
import "./Header.css";

function Header({ toggleSidebar }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const { notifications, addNotification, adminLogout } = useAdmin();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleLogout = () => {
    adminLogout();
    addNotification("Logged out successfully", "info");
    navigate("/login");
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-toggle" onClick={toggleSidebar}>
          <FiMenu size={24} />
        </button>
      </div>

      <div className="header-right">
        <div className="notification-container">
          <button
            className="icon-btn"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <FiBell size={20} />
            {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
          </button>

          {showNotifications && (
            <div className="dropdown notification-dropdown">
              <h4>Notifications</h4>
              {notifications.length === 0 ? (
                <p>No notifications</p>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`notification-item ${notif.type}`}
                  >
                    <p>{notif.message}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="profile-container">
          <button
            className="icon-btn"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <FiUser size={20} />
          </button>

          {showProfileMenu && (
            <div className="dropdown profile-dropdown">
              <button onClick={() => navigate("/settings")}>
                <FiSettings size={16} />
                Settings
              </button>
              <button onClick={handleLogout}>
                <FiLogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
