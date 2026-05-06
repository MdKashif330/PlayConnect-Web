import React, { useState } from "react";
import { useAdmin } from "../contexts/AdminContext";
import {
  FiEye,
  FiX,
  FiPhone,
  FiMail,
  FiUser,
  FiLock,
  FiCalendar,
  FiStar,
  FiUserPlus,
  FiSearch,
} from "react-icons/fi";
import "./Users.css";

function Users() {
  const { regularUsers, makeManager, addNotification } = useAdmin();
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const handleUserClick = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  const handleMakeManager = async (userId, userName) => {
    if (window.confirm(`Make ${userName} a manager?`)) {
      await makeManager(userId);
      addNotification(`${userName} is now a manager`, "success");
    }
  };

  // Filter users based on search term
  const filteredUsers = regularUsers.filter((user) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      user.name?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user.phone?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="users-page">
      <h1>Users Management</h1>

      <div className="users-stats">
        <div className="stat-badge">Total Users: {regularUsers.length}</div>
        {searchTerm && (
          <div className="stat-badge search-result">
            Search Results: {filteredUsers.length}
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="search-container">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, email or phone number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm("")}>
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-results">
                  <div className="no-results-content">
                    <p>🔍 No users found matching "{searchTerm}"</p>
                    <button onClick={() => setSearchTerm("")}>
                      Clear Search
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="user-cell">
                      <img
                        src={
                          user.profileImage || "https://via.placeholder.com/35"
                        }
                        alt={user.name}
                        className="avatar-table"
                      />
                      <span>{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.phone || "—"}</td>
                  <td>
                    <span className={`role-badge ${user.role}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${user.isApproved ? "approved" : "pending"}`}
                    >
                      {user.isApproved ? "Approved" : "Pending"}
                    </span>
                  </td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-view"
                        onClick={() => handleUserClick(user)}
                      >
                        <FiEye size={14} /> View
                      </button>
                      {user.role === "user" && user.isApproved && (
                        <button
                          className="btn-make-manager"
                          onClick={() => handleMakeManager(user._id, user.name)}
                        >
                          <FiUserPlus size={14} /> Make Manager
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* User Detail Modal - keep as is */}
      {showModal && selectedUser && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Details</h2>
              <button className="modal-close" onClick={closeModal}>
                <FiX size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="user-profile-header">
                <img
                  src={
                    selectedUser.profileImage ||
                    "https://via.placeholder.com/100"
                  }
                  alt={selectedUser.name}
                  className="avatar-large"
                />
                <h3>{selectedUser.name}</h3>
                <p
                  className={`user-status ${selectedUser.isApproved ? "approved" : "pending"}`}
                >
                  {selectedUser.isApproved
                    ? "Approved User"
                    : "Pending Approval"}
                </p>
              </div>

              <div className="user-info-grid">
                <div className="info-item">
                  <FiUser className="info-icon" />
                  <div>
                    <label>Full Name</label>
                    <p>{selectedUser.name}</p>
                  </div>
                </div>

                <div className="info-item">
                  <FiMail className="info-icon" />
                  <div>
                    <label>Email Address</label>
                    <p>{selectedUser.email}</p>
                  </div>
                </div>

                <div className="info-item">
                  <FiPhone className="info-icon" />
                  <div>
                    <label>Phone Number</label>
                    <p>{selectedUser.phone || "Not provided"}</p>
                  </div>
                </div>

                <div className="info-item">
                  <FiLock className="info-icon" />
                  <div>
                    <label>Role</label>
                    <p>{selectedUser.role}</p>
                  </div>
                </div>

                <div className="info-item">
                  <FiCalendar className="info-icon" />
                  <div>
                    <label>Joined Date</label>
                    <p>{new Date(selectedUser.createdAt).toLocaleString()}</p>
                  </div>
                </div>

                <div className="info-item">
                  <FiStar className="info-icon" />
                  <div>
                    <label>Last Updated</label>
                    <p>{new Date(selectedUser.updatedAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
