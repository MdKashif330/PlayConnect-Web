import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiCheckCircle,
  FiHelpCircle,
  FiInfo,
  FiLock,
  FiLogOut,
  FiMail,
  FiPhone,
  FiSettings,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import { authAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { getImageUrl } from "../../config";
import { formatDate, initials } from "../../utils/format";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import "./Profile.css";

const LINKS = [
  { to: "/profile/edit", label: "Edit profile", icon: <FiUser /> },
  { to: "/profile/password", label: "Change password", icon: <FiLock /> },
  { to: "/settings", label: "Settings", icon: <FiSettings /> },
  { to: "/about", label: "About PlayConnect", icon: <FiInfo /> },
  { to: "/faqs", label: "FAQs", icon: <FiHelpCircle /> },
];

const Profile = () => {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const deleteAccount = async () => {
    setBusy(true);
    try {
      await authAPI.deleteAccount();
      toast.success("Your account has been deleted.");
      logout();
      navigate("/");
    } catch (error) {
      toast.error(error.message || "Could not delete your account.");
    } finally {
      setBusy(false);
    }
  };

  const avatar = user?.profileImage ? getImageUrl(user.profileImage) : null;
  const roleLabel =
    user?.role === "manager"
      ? "Venue manager"
      : user?.role === "admin"
        ? "Administrator"
        : "Player";

  return (
    <div className="profile-page">
      <div className="page-head">
        <div>
          <h1>My profile</h1>
          <p>Your account details and preferences.</p>
        </div>
      </div>

      <section className="card profile-card">
        {avatar ? (
          <img src={avatar} alt="" className="profile-avatar" />
        ) : (
          <span className="profile-avatar profile-avatar-text">
            {initials(user?.name)}
          </span>
        )}

        <div className="profile-card-body">
          <h2>{user?.name}</h2>
          <div className="profile-badges">
            <span className="badge badge-role">{roleLabel}</span>
            {user?.isVerified && (
              <span className="badge badge-success">
                <FiCheckCircle size={11} /> Email verified
              </span>
            )}
          </div>
          <div className="profile-contacts">
            <span>
              <FiMail size={13} /> {user?.email}
            </span>
            {user?.phone && (
              <span>
                <FiPhone size={13} /> {user.phone}
              </span>
            )}
          </div>
          {user?.createdAt && (
            <p className="muted">Member since {formatDate(user.createdAt)}</p>
          )}
        </div>

        <Link to="/profile/edit" className="btn btn-role">
          Edit profile
        </Link>
      </section>

      <section className="card profile-links">
        {LINKS.map((link) => (
          <Link to={link.to} className="profile-link" key={link.to}>
            <span className="profile-link-icon">{link.icon}</span>
            <span>{link.label}</span>
          </Link>
        ))}
      </section>

      <section className="card profile-links">
        <button type="button" className="profile-link" onClick={logout}>
          <span className="profile-link-icon">
            <FiLogOut />
          </span>
          <span>Log out</span>
        </button>
        <button
          type="button"
          className="profile-link danger"
          onClick={() => setConfirmOpen(true)}
        >
          <span className="profile-link-icon">
            <FiTrash2 />
          </span>
          <span>Delete my account</span>
        </button>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete your account?"
        message="This permanently removes your profile, bookings and saved venues. It cannot be undone."
        confirmLabel="Delete forever"
        danger
        busy={busy}
        onConfirm={deleteAccount}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default Profile;
