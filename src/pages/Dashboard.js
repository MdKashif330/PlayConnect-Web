import React, { useState, useEffect } from "react";
import { useAdmin } from "../contexts/AdminContext";
import {
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiCalendar,
  FiCheck,
  FiX,
} from "react-icons/fi";
import "./Dashboard.css";

function Dashboard() {
  const {
    users,
    venues,
    approveUser,
    rejectUser,
    approveManager,
    rejectManager,
    addNotification,
    loading,
  } = useAdmin();

  const [showUserApprovals, setShowUserApprovals] = useState(true);
  const [showManagerApprovals, setShowManagerApprovals] = useState(true);

  // Filter pending users (role: 'user' and not approved)
  const pendingUsers = users.filter((u) => u.role === "user" && !u.isApproved);

  // Filter pending managers (role: 'manager' and not approved)
  const pendingManagers = users.filter(
    (u) => u.role === "manager" && !u.isApproved,
  );

  // Total regular users (role: 'user' and approved)
  const totalUsers = users.filter(
    (u) => u.role === "user" && u.isApproved,
  ).length;

  // Total approved managers
  const totalManagers = users.filter(
    (u) => u.role === "manager" && u.isApproved,
  ).length;

  // Total venues
  const totalVenues = venues.length;

  // Total pending approvals (both users and managers)
  const pendingApprovals = pendingUsers.length + pendingManagers.length;

  useEffect(() => {
    if (pendingUsers.length > 0) {
      pendingUsers.forEach((user) => {
        addNotification(
          `New user signup: ${user.name} needs approval`,
          "warning",
        );
      });
    }
    if (pendingManagers.length > 0) {
      pendingManagers.forEach((manager) => {
        addNotification(
          `New manager signup: ${manager.name} needs approval`,
          "warning",
        );
      });
    }
  }, []);

  const handleApproveUser = async (userId, userName) => {
    if (window.confirm(`Approve ${userName}?`)) {
      await approveUser(userId);
      addNotification(`${userName} has been approved`, "success");
    }
  };

  const handleRejectUser = async (userId, userName) => {
    if (window.confirm(`Reject ${userName}? This will delete the user.`)) {
      await rejectUser(userId);
      addNotification(`${userName} has been rejected`, "warning");
    }
  };

  const handleApproveManager = async (managerId, managerName) => {
    if (window.confirm(`Approve ${managerName} as manager?`)) {
      await approveManager(managerId);
      addNotification(`${managerName} has been approved as manager`, "success");
    }
  };

  const handleRejectManager = async (managerId, managerName) => {
    if (
      window.confirm(`Reject ${managerName}? This will delete the manager.`)
    ) {
      await rejectManager(managerId);
      addNotification(`${managerName} has been rejected`, "warning");
    }
  };

  if (loading) {
    return <div className="dashboard">Loading dashboard data...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="analytics-cards">
        <div className="analytics-card">
          <div className="card-icon">
            <FiUsers size={32} />
          </div>
          <div className="card-info">
            <h3>Total Users</h3>
            <p className="card-number">{totalUsers}</p>
          </div>
        </div>

        <div className="analytics-card">
          <div className="card-icon">
            <FiUserCheck size={32} />
          </div>
          <div className="card-info">
            <h3>Total Managers</h3>
            <p className="card-number">{totalManagers}</p>
          </div>
        </div>

        <div className="analytics-card">
          <div className="card-icon">
            <FiUserX size={32} />
          </div>
          <div className="card-info">
            <h3>Pending Approvals</h3>
            <p className="card-number">{pendingApprovals}</p>
          </div>
        </div>

        <div className="analytics-card">
          <div className="card-icon">
            <FiCalendar size={32} />
          </div>
          <div className="card-info">
            <h3>Total Venues</h3>
            <p className="card-number">{totalVenues}</p>
          </div>
        </div>
      </div>

      <div className="approval-sections">
        {/* User Approval Requests */}
        <div className="approval-card">
          <div
            className="approval-header"
            onClick={() => setShowUserApprovals(!showUserApprovals)}
          >
            <h3>User Approval Requests</h3>
            <span className="badge">{pendingUsers.length}</span>
          </div>

          {showUserApprovals && (
            <div className="approval-list">
              {pendingUsers.length === 0 ? (
                <p className="no-data">No pending user approvals</p>
              ) : (
                pendingUsers.map((user) => (
                  <div key={user._id} className="approval-item">
                    <div className="approval-info">
                      <img
                        src={
                          user.profileImage || "https://via.placeholder.com/40"
                        }
                        alt={user.name}
                        className="avatar-small"
                      />
                      <div>
                        <p className="approval-name">{user.name}</p>
                        <p className="approval-email">{user.email}</p>
                        {user.phone && (
                          <p className="approval-phone">{user.phone}</p>
                        )}
                      </div>
                    </div>
                    <div className="approval-actions">
                      <button
                        className="btn-approve"
                        onClick={() => handleApproveUser(user._id, user.name)}
                      >
                        <FiCheck size={16} /> Approve
                      </button>
                      <button
                        className="btn-reject"
                        onClick={() => handleRejectUser(user._id, user.name)}
                      >
                        <FiX size={16} /> Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Manager Approval Requests */}
        <div className="approval-card">
          <div
            className="approval-header"
            onClick={() => setShowManagerApprovals(!showManagerApprovals)}
          >
            <h3>Manager Approval Requests</h3>
            <span className="badge">{pendingManagers.length}</span>
          </div>

          {showManagerApprovals && (
            <div className="approval-list">
              {pendingManagers.length === 0 ? (
                <p className="no-data">No pending manager approvals</p>
              ) : (
                pendingManagers.map((manager) => (
                  <div key={manager._id} className="approval-item">
                    <div className="approval-info">
                      <img
                        src={
                          manager.profileImage ||
                          "https://via.placeholder.com/40"
                        }
                        alt={manager.name}
                        className="avatar-small"
                      />
                      <div>
                        <p className="approval-name">{manager.name}</p>
                        <p className="approval-email">{manager.email}</p>
                        {manager.phone && (
                          <p className="approval-phone">{manager.phone}</p>
                        )}
                      </div>
                    </div>
                    <div className="approval-actions">
                      <button
                        className="btn-approve"
                        onClick={() =>
                          handleApproveManager(manager._id, manager.name)
                        }
                      >
                        <FiCheck size={16} /> Approve
                      </button>
                      <button
                        className="btn-reject"
                        onClick={() =>
                          handleRejectManager(manager._id, manager.name)
                        }
                      >
                        <FiX size={16} /> Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
