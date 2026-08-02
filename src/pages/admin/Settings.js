import React, { useState } from "react";
import {
  FiGlobe,
  FiInfo,
  FiMail,
  FiMoon,
  FiPhone,
  FiSave,
  FiSmartphone,
  FiUser,
} from "react-icons/fi";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useAdmin } from "../../contexts/AdminContext";
import { authAPI } from "../../services/api";
import "./admin.css";
import "./Settings.css";

function Settings() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme, vibration, setVibration, language, setLanguage } =
    useTheme();
  const { addNotification } = useAdmin();

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const setField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const setPasswordField = (key) => (e) =>
    setPassword((prev) => ({ ...prev, [key]: e.target.value }));

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      addNotification("Name and email are required", "error");
      return;
    }
    setSaving(true);
    try {
      const updated = await authAPI.updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      });
      updateUser(updated.user || updated);
      addNotification("Profile updated", "success");
    } catch (error) {
      addNotification(error.message || "Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (password.newPassword.length < 6) {
      addNotification("New password must be at least 6 characters", "error");
      return;
    }
    if (password.newPassword !== password.confirmPassword) {
      addNotification("New passwords do not match", "error");
      return;
    }
    setChangingPassword(true);
    try {
      await authAPI.changePassword(
        password.currentPassword,
        password.newPassword,
      );
      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      addNotification("Password changed", "success");
    } catch (error) {
      addNotification(error.message || "Failed to change password", "error");
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="admin-page">
      <h1>Settings</h1>
      <p className="admin-page-sub">
        Your admin account and console preferences.
      </p>

      <div className="settings-columns">
        <section className="card card-pad">
          <h3 className="settings-card-title">
            <FiUser /> Admin profile
          </h3>
          <form className="form-grid" onSubmit={saveProfile}>
            <div className="field">
              <label htmlFor="admin-name">Full name</label>
              <input
                id="admin-name"
                type="text"
                value={form.name}
                onChange={setField("name")}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-email">
                <FiMail size={12} /> Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={form.email}
                onChange={setField("email")}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-phone">
                <FiPhone size={12} /> Phone
              </label>
              <input
                id="admin-phone"
                type="tel"
                value={form.phone}
                onChange={setField("phone")}
                placeholder="Not provided"
              />
            </div>
            <div className="form-actions">
              <button className="btn btn-role" type="submit" disabled={saving}>
                <FiSave size={15} /> {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>

          <div className="divider" />

          <h3 className="settings-card-title">Change password</h3>
          <form className="form-grid" onSubmit={savePassword}>
            <div className="field">
              <label htmlFor="current-password">Current password</label>
              <input
                id="current-password"
                type="password"
                value={password.currentPassword}
                onChange={setPasswordField("currentPassword")}
                autoComplete="current-password"
              />
            </div>
            <div className="field">
              <label htmlFor="new-password">New password</label>
              <input
                id="new-password"
                type="password"
                value={password.newPassword}
                onChange={setPasswordField("newPassword")}
                autoComplete="new-password"
              />
            </div>
            <div className="field">
              <label htmlFor="confirm-password">Confirm new password</label>
              <input
                id="confirm-password"
                type="password"
                value={password.confirmPassword}
                onChange={setPasswordField("confirmPassword")}
                autoComplete="new-password"
              />
            </div>
            <div className="form-actions">
              <button
                className="btn btn-outline"
                type="submit"
                disabled={changingPassword}
              >
                {changingPassword ? "Updating..." : "Update password"}
              </button>
            </div>
          </form>
        </section>

        <div className="stack">
          <section className="card card-pad">
            <h3 className="settings-card-title">Console preferences</h3>

            <div className="pref-row">
              <FiMoon />
              <div>
                <strong>Dark mode</strong>
                <p>Switch the console to a dark palette.</p>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={theme === "dark"}
                  onChange={(e) =>
                    setTheme(e.target.checked ? "dark" : "light")
                  }
                />
                <span className="switch-track" />
              </label>
            </div>

            <div className="pref-row">
              <FiSmartphone />
              <div>
                <strong>Haptic feedback</strong>
                <p>Vibrate on notifications where supported.</p>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={vibration}
                  onChange={(e) => setVibration(e.target.checked)}
                />
                <span className="switch-track" />
              </label>
            </div>

            <div className="pref-row">
              <FiGlobe />
              <div>
                <strong>Language</strong>
                <p>Interface language preference.</p>
              </div>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">English</option>
                <option value="ur">اردو</option>
              </select>
            </div>
          </section>

          <section className="card card-pad">
            <h3 className="settings-card-title">
              <FiInfo /> About
            </h3>
            <div className="info-list">
              <div className="info-row">
                <span className="info-label">Application</span>
                <span className="info-value">PlayConnect Admin</span>
              </div>
              <div className="info-row">
                <span className="info-label">Version</span>
                <span className="info-value">1.0.0</span>
              </div>
              <div className="info-row">
                <span className="info-label">Support</span>
                <span className="info-value">support@playconnect.pk</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Settings;
