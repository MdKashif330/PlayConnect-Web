import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  FiUsers,
  FiBriefcase,
  FiMap,
  FiCheckCircle,
  FiAlertCircle,
  FiArrowRight,
} from "react-icons/fi";
import { useAdmin } from "../../contexts/AdminContext";
import { getImageUrl } from "../../config";
import { isAccountVerified } from "../../utils/account";
import "./admin.css";
import "./Dashboard.css";

const AVATAR_FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" rx="20" fill="%23cfd8e3"/></svg>`,
  );

const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

function Dashboard() {
  const { regularUsers, managersList, venues, loading } = useAdmin();

  const unverified = useMemo(
    () =>
      [...regularUsers, ...managersList].filter((u) => !isAccountVerified(u))
        .length,
    [regularUsers, managersList],
  );

  const recentSignups = useMemo(
    () => [...regularUsers, ...managersList].sort(byNewest).slice(0, 6),
    [regularUsers, managersList],
  );

  const recentVenues = useMemo(
    () => [...venues].sort(byNewest).slice(0, 5),
    [venues],
  );

  if (loading) {
    return <div className="dashboard">Loading dashboard data...</div>;
  }

  const cards = [
    {
      label: "Players",
      value: regularUsers.length,
      icon: <FiUsers size={28} />,
      to: "/admin/users",
    },
    {
      label: "Venue managers",
      value: managersList.length,
      icon: <FiBriefcase size={28} />,
      to: "/admin/managers",
    },
    {
      label: "Venues listed",
      value: venues.length,
      icon: <FiMap size={28} />,
      to: "/admin/venues",
    },
    {
      label: "Email verified",
      value: `${regularUsers.length + managersList.length - unverified}/${
        regularUsers.length + managersList.length
      }`,
      icon:
        unverified > 0 ? (
          <FiAlertCircle size={28} />
        ) : (
          <FiCheckCircle size={28} />
        ),
      to: "/admin/users",
    },
  ];

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <p className="dashboard-sub">
        Accounts activate themselves through email verification, so there is
        nothing here waiting on your approval.
      </p>

      <div className="analytics-cards">
        {cards.map((card) => (
          <Link to={card.to} className="analytics-card" key={card.label}>
            <div className="card-icon">{card.icon}</div>
            <div className="card-info">
              <h3>{card.label}</h3>
              <p className="card-number">{card.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="dashboard-columns">
        <section className="panel">
          <div className="panel-head">
            <h3>Recent signups</h3>
            <Link to="/admin/users">
              View all <FiArrowRight size={14} />
            </Link>
          </div>
          {recentSignups.length === 0 ? (
            <p className="no-data">No accounts yet</p>
          ) : (
            <ul className="panel-list">
              {recentSignups.map((person) => (
                <li key={person._id}>
                  <img
                    src={getImageUrl(person.profileImage) || AVATAR_FALLBACK}
                    alt=""
                    className="avatar-small"
                    onError={(e) => {
                      e.target.src = AVATAR_FALLBACK;
                    }}
                  />
                  <div className="panel-list-body">
                    <p className="panel-list-title">{person.name}</p>
                    <p className="panel-list-sub">{person.email}</p>
                  </div>
                  <div className="panel-list-meta">
                    <span className={`role-badge ${person.role}`}>
                      {person.role}
                    </span>
                    <span
                      className={`status-badge ${
                        isAccountVerified(person) ? "approved" : "pending"
                      }`}
                    >
                      {isAccountVerified(person) ? "Verified" : "Unverified"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h3>Latest venues</h3>
            <Link to="/admin/venues">
              View all <FiArrowRight size={14} />
            </Link>
          </div>
          {recentVenues.length === 0 ? (
            <p className="no-data">No venues listed yet</p>
          ) : (
            <ul className="panel-list">
              {recentVenues.map((venue) => (
                <li key={venue._id}>
                  <span className="venue-dot">
                    <FiMap size={16} />
                  </span>
                  <div className="panel-list-body">
                    <p className="panel-list-title">{venue.name}</p>
                    <p className="panel-list-sub">
                      {venue.address ||
                        venue.location?.address ||
                        "No address provided"}
                    </p>
                  </div>
                  <Link
                    className="panel-list-action"
                    to={`/admin/venues/${venue._id}`}
                  >
                    Details
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
