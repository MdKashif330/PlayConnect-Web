import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { authAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";

const MIN_LENGTH = 6;

const ChangePassword = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!current) return toast.error("Enter your current password.");
    if (next.length < MIN_LENGTH)
      return toast.error(
        `Your new password must be at least ${MIN_LENGTH} characters.`,
      );
    if (next !== confirm) return toast.error("The new passwords don't match.");

    setSaving(true);
    try {
      await authAPI.changePassword(current, next);
      toast.success("Password changed.");
      navigate("/profile");
    } catch (error) {
      toast.error(error.message || "Could not change your password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 520 }}>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate(-1)}
      >
        <FiArrowLeft /> Back
      </button>

      <div className="page-head" style={{ marginTop: 12 }}>
        <div>
          <h1>Change password</h1>
          <p>Pick something you don&apos;t use anywhere else.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card card-pad form-grid">
        <div className="field">
          <label htmlFor="cur-pass">Current password</label>
          <input
            id="cur-pass"
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="new-pass">New password</label>
          <input
            id="new-pass"
            type="password"
            autoComplete="new-password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
          />
          <span className="field-hint">
            At least {MIN_LENGTH} characters.
          </span>
        </div>

        <div className="field">
          <label htmlFor="confirm-pass">Confirm new password</label>
          <input
            id="confirm-pass"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {confirm && confirm !== next && (
            <span className="field-error">Passwords don&apos;t match.</span>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-role" disabled={saving}>
            {saving ? "Saving..." : "Update password"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;
