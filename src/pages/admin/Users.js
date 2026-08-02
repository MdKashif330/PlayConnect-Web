import React, { useMemo, useState } from "react";
import {
  FiCalendar,
  FiCheckCircle,
  FiEye,
  FiMail,
  FiPhone,
  FiSearch,
  FiTrash2,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";
import { useAdmin } from "../../contexts/AdminContext";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { getImageUrl } from "../../config";
import { formatDate, formatDateTime } from "../../utils/format";
import { isAccountVerified } from "../../utils/account";
import "./admin.css";

const AVATAR_FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="48" fill="%23cfd8e3"/></svg>`,
  );

function Users() {
  const { regularUsers, makeManager, deleteUser, verifyUserManually } =
    useAdmin();
  const [selected, setSelected] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return regularUsers;
    return regularUsers.filter((u) =>
      [u.name, u.email, u.phone].some((v) => v?.toLowerCase().includes(q)),
    );
  }, [regularUsers, search]);

  const runConfirm = async () => {
    if (!confirm) return;
    setBusy(true);
    const ok = await confirm.action();
    setBusy(false);
    setConfirm(null);
    if (ok && confirm.closeDetail) setSelected(null);
  };

  const askPromote = (user) =>
    setConfirm({
      title: "Make manager",
      message: `${user.name} will get a venue manager account and can start listing venues. Continue?`,
      confirmLabel: "Make manager",
      action: () => makeManager(user._id),
      closeDetail: true,
    });

  const askDelete = (user) =>
    setConfirm({
      title: "Delete account",
      message: `Permanently delete ${user.name}? Their bookings and data cannot be recovered.`,
      confirmLabel: "Delete",
      danger: true,
      action: () => deleteUser(user._id),
      closeDetail: true,
    });

  const askVerify = (user) =>
    setConfirm({
      title: "Mark as verified",
      message: `${user.name} never confirmed their email. Verify the account manually?`,
      confirmLabel: "Verify",
      action: () => verifyUserManually(user._id),
      closeDetail: false,
    });

  return (
    <div className="admin-page">
      <h1>Players</h1>
      <p className="admin-page-sub">
        Everyone who signed up as a player. Accounts activate through email
        verification.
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
            ? `${filtered.length} of ${regularUsers.length}`
            : `${regularUsers.length} players`}
        </span>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Email status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="6">
                  <div className="admin-empty">
                    <p>
                      {search
                        ? `No players match "${search}"`
                        : "No players have signed up yet."}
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
              filtered.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="person-cell">
                      <img
                        src={getImageUrl(user.profileImage) || AVATAR_FALLBACK}
                        alt=""
                        className="avatar-table"
                        onError={(e) => {
                          e.target.src = AVATAR_FALLBACK;
                        }}
                      />
                      <span>{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.phone || "—"}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        isAccountVerified(user) ? "approved" : "pending"
                      }`}
                    >
                      {isAccountVerified(user) ? "Verified" : "Unverified"}
                    </span>
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => setSelected(user)}
                      >
                        <FiEye size={14} /> View
                      </button>
                      <button
                        className="btn btn-role btn-sm"
                        onClick={() => askPromote(user)}
                      >
                        <FiUserPlus size={14} /> Make manager
                      </button>
                      <button
                        className="btn btn-red btn-sm"
                        onClick={() => askDelete(user)}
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
        title="Player details"
        onClose={() => setSelected(null)}
        size="md"
        footer={
          selected && (
            <>
              {!isAccountVerified(selected) && (
                <button
                  className="btn btn-outline"
                  onClick={() => askVerify(selected)}
                >
                  <FiCheckCircle size={15} /> Mark verified
                </button>
              )}
              <button
                className="btn btn-red"
                onClick={() => askDelete(selected)}
              >
                <FiTrash2 size={15} /> Delete account
              </button>
            </>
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
              <span
                className={`status-badge ${
                  isAccountVerified(selected) ? "approved" : "pending"
                }`}
              >
                {isAccountVerified(selected)
                  ? "Email verified"
                  : "Email not verified"}
              </span>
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
          </>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.confirmLabel}
        danger={confirm?.danger}
        busy={busy}
        onConfirm={runConfirm}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}

export default Users;
