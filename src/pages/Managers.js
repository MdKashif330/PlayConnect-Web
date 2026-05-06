import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../contexts/AdminContext";
import {
  FiEye,
  FiX,
  FiPhone,
  FiMail,
  FiUser,
  FiCalendar,
  FiMap,
  FiHash,
  FiSearch,
} from "react-icons/fi";
import "./Managers.css";

function Managers() {
  const navigate = useNavigate();
  const { managersList, venues } = useAdmin();
  const [selectedManager, setSelectedManager] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const managers = managersList;

  const handleManagerClick = (manager) => {
    setSelectedManager(manager);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedManager(null);
  };

  // Get venues for the selected manager
  const getManagerVenues = (managerId) => {
    return venues.filter((venue) => {
      const venueManagerId = venue.manager?._id || venue.manager;
      return venueManagerId === managerId;
    });
  };

  // Filter managers based on search term
  const filteredManagers = managers.filter((manager) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      manager.name?.toLowerCase().includes(searchLower) ||
      manager.email?.toLowerCase().includes(searchLower) ||
      manager.phone?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="managers-page">
      <h1>Managers Management</h1>

      <div className="managers-stats">
        <div className="stat-badge">Total Managers: {managers.length}</div>
        {searchTerm && (
          <div className="stat-badge search-result">
            Search Results: {filteredManagers.length}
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

      <div className="managers-table-container">
        <table className="managers-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredManagers.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-results">
                  <div className="no-results-content">
                    <p>🔍 No managers found matching "{searchTerm}"</p>
                    <button onClick={() => setSearchTerm("")}>
                      Clear Search
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredManagers.map((manager) => (
                <tr key={manager._id}>
                  <td>
                    <div className="manager-cell">
                      <img
                        src={
                          manager.profileImage ||
                          "https://via.placeholder.com/35"
                        }
                        alt={manager.name}
                        className="avatar-table"
                      />
                      <span>{manager.name}</span>
                    </div>
                  </td>
                  <td>{manager.email}</td>
                  <td>{manager.phone || "—"}</td>
                  <td>
                    <span
                      className={`status-badge ${manager.isApproved ? "approved" : "pending"}`}
                    >
                      {manager.isApproved ? "Active" : "Pending"}
                    </span>
                  </td>
                  <td>{new Date(manager.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="btn-view"
                      onClick={() => handleManagerClick(manager)}
                    >
                      <FiEye size={14} /> View Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Manager Detail Modal */}
      {showModal && selectedManager && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal-content manager-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Manager Details</h2>
              <button className="modal-close" onClick={closeModal}>
                <FiX size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="manager-profile-header">
                <img
                  src={
                    selectedManager.profileImage ||
                    "https://via.placeholder.com/100"
                  }
                  alt={selectedManager.name}
                  className="avatar-large"
                />
                <h3>{selectedManager.name}</h3>
                <p className="manager-status approved">Manager</p>
              </div>

              <div className="manager-info-grid">
                <div className="info-item">
                  <FiUser className="info-icon" />
                  <div>
                    <label>Full Name</label>
                    <p>{selectedManager.name}</p>
                  </div>
                </div>

                <div className="info-item">
                  <FiMail className="info-icon" />
                  <div>
                    <label>Email Address</label>
                    <p>{selectedManager.email}</p>
                  </div>
                </div>

                <div className="info-item">
                  <FiPhone className="info-icon" />
                  <div>
                    <label>Phone Number</label>
                    <p>{selectedManager.phone || "Not provided"}</p>
                  </div>
                </div>

                <div className="info-item">
                  <FiCalendar className="info-icon" />
                  <div>
                    <label>Joined Date</label>
                    <p>
                      {new Date(selectedManager.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="venues-section">
                <h3>
                  <FiMap className="section-icon" />
                  Venues Created by {selectedManager.name}
                </h3>
                {getManagerVenues(selectedManager._id).length === 0 ? (
                  <div className="no-venues">
                    <p>🏢 No venues created yet</p>
                    <p className="no-venues-sub">
                      This manager hasn't created any venues
                    </p>
                  </div>
                ) : (
                  <div className="venues-list">
                    {getManagerVenues(selectedManager._id).map((venue) => (
                      <div key={venue._id} className="venue-card">
                        <div className="venue-header">
                          <FiMap className="venue-icon" />
                          <h4>{venue.name}</h4>
                          <button
                            className="view-venue-btn"
                            onClick={() => navigate(`/venue/${venue._id}`)}
                            title="View Venue Details"
                          >
                            <FiEye size={16} /> View Details
                          </button>
                        </div>
                        <p className="venue-address">
                          {venue.address ||
                            venue.location?.address ||
                            "No address provided"}
                        </p>
                        {venue.description && (
                          <p className="venue-description">
                            {venue.description}
                          </p>
                        )}
                        <div className="venue-facilities">
                          {venue.facilities?.lights && (
                            <span className="facility-badge">💡 Lights</span>
                          )}
                          {venue.facilities?.parking && (
                            <span className="facility-badge">🅿️ Parking</span>
                          )}
                          {venue.facilities?.cafeteria && (
                            <span className="facility-badge">☕ Cafeteria</span>
                          )}
                          {venue.facilities?.coaching && (
                            <span className="facility-badge">🏋️ Coaching</span>
                          )}
                          {venue.facilities?.sportsGoods && (
                            <span className="facility-badge">
                              🏸 Sports Goods
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Managers;
