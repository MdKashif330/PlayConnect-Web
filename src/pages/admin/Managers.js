import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiCalendar,
  FiEye,
  FiMail,
  FiMap,
  FiPhone,
  FiSearch,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import { useAdmin } from "../../contexts/AdminContext";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { getImageUrl } from "../../config";
import { formatDate, formatDateTime } from "../../utils/format";
import { isAccountVerified } from "../../utils/account";
import "./admin.css";
import "./Managers.css";

const AVATAR_FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="48" fill="%23cfd8e3"/></svg>`,
  );

const FACILITY_LABELS = {
  lights: "Lights",
  parking: "Parking",
  cafeteria: "Cafeteria",
  coaching: "Coaching",
  sportsGoods: "Sports goods",
};

function Managers() {
  const { managersList, getVenuesByManager, deleteManager } = useAdmin();
  const [selected, setSelected] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return managersList;
    return managersList.filter((m) =>
      [m.name, m.email, m.phone].some((v) => v?.toLowerCase().includes(q)),
    );
  }, [managersList, search]);

  const askDelete = (manager) =>
    setConfirm({
      name: manager.name,
      id: manager._id,
      venues: getVenuesByManager(manager._id).length,
    });

  const runDelete = async () => {
    setBusy(true);
    const ok = await deleteManager(confirm.id);
    setBusy(false);
    setConfirm(null);
    if (ok) setSelected(null);
  };

  const selectedVenues = selected ? getVenuesByManager(selected._id) : [];

  return (
    <div className="admin-page">
      <h1>Venue managers</h1>
      <p className="admin-page-sub">
        Managers who list venues and take bookings on the platform.
      </p>

      <div className="admin-toolbar">
        <div className="search-bar">
          <FiSearch />
          <input
            type="text"
            placeholder="Search by name, email or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="admin-count">
          {search
            ? `${filtered.length} of ${managersList.length}`
            : `${managersList.length} managers`}
        </span>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Venues</th>
              <th>Email status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="7">
                  <div className="admin-empty">
                    <p>
                      {search
                        ? `No managers match "${search}"`
                        : "No managers yet. Promote a player from the Players page."}
                    </p>
                    {search && (
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => setSearch("")}
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((manager) => (
                <tr key={manager._id}>
                  <td>
                    <div className="person-cell">
                      <img
                        src={
                          getImageUrl(manager.profileImage) || AVATAR_FALLBACK
                        }
                        alt=""
                        className="avatar-table"
                        onError={(e) => {
                          e.target.src = AVATAR_FALLBACK;
                        }}
                      />
                      <span>{manager.name}</span>
                    </div>
                  </td>
                  <td>{manager.email}</td>
                  <td>{manager.phone || "—"}</td>
                  <td>{getVenuesByManager(manager._id).length}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        isAccountVerified(manager) ? "approved" : "pending"
                      }`}
                    >
                      {isAccountVerified(manager) ? "Verified" : "Unverified"}
                    </span>
                  </td>
                  <td>{formatDate(manager.createdAt)}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => setSelected(manager)}
                      >
                        <FiEye size={14} /> View
                      </button>
                      <button
                        className="btn btn-red btn-sm"
                        onClick={() => askDelete(manager)}
                      >
                        <FiTrash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!selected}
        title="Manager details"
        onClose={() => setSelected(null)}
        size="lg"
        footer={
          selected && (
            <button
              className="btn btn-red"
              onClick={() => askDelete(selected)}
            >
              <FiTrash2 size={15} /> Delete manager
            </button>
          )
        }
      >
        {selected && (
          <>
            <div className="person-head">
              <img
                src={getImageUrl(selected.profileImage) || AVATAR_FALLBACK}
                alt=""
                className="avatar-lg"
                onError={(e) => {
                  e.target.src = AVATAR_FALLBACK;
                }}
              />
              <h3>{selected.name}</h3>
              <span className="role-badge manager">Manager</span>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <FiUser />
                <div>
                  <label>Full name</label>
                  <p>{selected.name}</p>
                </div>
              </div>
              <div className="detail-item">
                <FiMail />
                <div>
                  <label>Email</label>
                  <p>{selected.email}</p>
                </div>
              </div>
              <div className="detail-item">
                <FiPhone />
                <div>
                  <label>Phone</label>
                  <p>{selected.phone || "Not provided"}</p>
                </div>
              </div>
              <div className="detail-item">
                <FiCalendar />
                <div>
                  <label>Joined</label>
                  <p>{formatDateTime(selected.createdAt)}</p>
                </div>
              </div>
            </div>

            <h4 className="manager-venues-title">
              <FiMap /> Venues ({selectedVenues.length})
            </h4>

            {selectedVenues.length === 0 ? (
              <p className="manager-no-venues">
                This manager hasn't listed any venues yet.
              </p>
            ) : (
              <div className="manager-venues">
                {selectedVenues.map((venue) => (
                  <div className="manager-venue" key={venue._id}>
                    <div className="manager-venue-head">
                      <h5>{venue.name}</h5>
                      <Link
                        className="btn btn-outline btn-sm"
                        to={`/admin/venues/${venue._id}`}
                        onClick={() => setSelected(null)}
                      >
                        <FiEye size={14} /> Details
                      </Link>
                    </div>
                    <p className="manager-venue-address">
                      {venue.address ||
                        venue.location?.address ||
                        "No address provided"}
                    </p>
                    <div className="manager-venue-tags">
                      {Object.entries(FACILITY_LABELS)
                        .filter(([key]) => venue.facilities?.[key])
                        .map(([key, label]) => (
                          <span className="badge badge-neutral" key={key}>
                            {label}
                          </span>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        title="Delete manager"
        message={
          confirm
            ? `Permanently delete ${confirm.name}?${
                confirm.venues
                  ? ` Their ${confirm.venues} venue(s) and related bookings will be affected.`
                  : ""
              }`
            : ""
        }
        confirmLabel="Delete"
        danger
        busy={busy}
        onConfirm={runDelete}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}

export default Managers;
