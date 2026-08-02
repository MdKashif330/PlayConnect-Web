import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiCamera } from "react-icons/fi";
import { authAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { getImageUrl } from "../../config";
import { initials } from "../../utils/format";
import "./Profile.css";

const EditProfile = () => {
  const { user, updateUser, refreshUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setForm({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
    });
  }, [user]);

  const uploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const res = await authAPI.uploadProfileImage(file);
      updateUser({ profileImage: res.imageUrl || res.user?.profileImage });
      toast.success("Profile photo updated.");
    } catch (error) {
      toast.error(error.message || "Could not upload the image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Your name can't be empty.");
      return;
    }

    setSaving(true);
    try {
      await authAPI.updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      });
      await refreshUser();
      toast.success("Profile updated.");
      navigate("/profile");
    } catch (error) {
      toast.error(error.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const avatar = user?.profileImage ? getImageUrl(user.profileImage) : null;

  return (
    <div style={{ maxWidth: 640 }}>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate(-1)}
      >
        <FiArrowLeft /> Back
      </button>

      <div className="page-head" style={{ marginTop: 12 }}>
        <div>
          <h1>Edit profile</h1>
          <p>Keep your contact details current so venues can reach you.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="stack">
        <section className="card card-pad">
          <div className="row" style={{ gap: 18 }}>
            {avatar ? (
              <img src={avatar} alt="" className="profile-avatar" />
            ) : (
              <span className="profile-avatar profile-avatar-text">
                {initials(form.name)}
              </span>
            )}
            <div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                <FiCamera /> {uploading ? "Uploading..." : "Change photo"}
              </button>
              <p className="field-hint" style={{ marginTop: 8 }}>
                JPG or PNG, up to 5 MB.
              </p>
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={uploadAvatar}
          />
        </section>

        <section className="card card-pad">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="pf-name">Full name *</label>
              <input
                id="pf-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="pf-email">Email</label>
              <input
                id="pf-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="pf-phone">Phone number</label>
              <input
                id="pf-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="03xx xxxxxxx"
              />
            </div>
          </div>
        </section>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-role" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfile;
