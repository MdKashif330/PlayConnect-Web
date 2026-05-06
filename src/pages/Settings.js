import React, { useState, useEffect } from "react";
import { useAdmin } from "../contexts/AdminContext";
import apiService from "../services/apiService";
import {
  FiUser,
  FiLock,
  FiSun,
  FiMoon,
  FiBell,
  FiBellOff,
  FiGlobe,
  FiInfo,
  FiSave,
  FiEdit2,
  FiUpload,
  FiMail,
  FiPhone,
} from "react-icons/fi";
import "./Settings.css";

function Settings() {
  const {
    theme,
    setTheme,
    vibration,
    setVibration,
    language,
    setLanguage,
    token,
    addNotification,
  } = useAdmin();

  const [adminProfile, setAdminProfile] = useState({
    name: "",
    email: "",
    profileImage: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchAdminProfile();
  }, []);

  const fetchAdminProfile = async () => {
    setLoading(true);
    try {
      const response = await apiService.get("/api/auth/me", token);
      console.log("Profile data:", response);

      setAdminProfile({
        name: response.name || "Admin",
        email: response.email || "admin@playconnect.com",
        profileImage:
          response.profileImage || "https://via.placeholder.com/150",
        phone: response.phone || "",
      });

      setEditForm({
        name: response.name || "",
        email: response.email || "",
        phone: response.phone || "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
      addNotification("Failed to load profile", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async () => {
    if (
      editForm.newPassword &&
      editForm.newPassword !== editForm.confirmPassword
    ) {
      addNotification("New passwords do not match", "error");
      return;
    }

    setLoading(true);
    try {
      // Update profile
      const profileData = {
        name: editForm.name,
        email: editForm.email,
        phone: editForm.phone,
      };

      await apiService.put("/api/auth/update-profile", profileData, token);
      addNotification("Profile updated successfully!", "success");

      // Update password if provided
      if (editForm.newPassword && editForm.currentPassword) {
        await apiService.put(
          "/api/auth/change-password",
          {
            currentPassword: editForm.currentPassword,
            newPassword: editForm.newPassword,
          },
          token,
        );
        addNotification("Password changed successfully!", "success");
      }

      // Upload image if selected
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const imageResponse = await apiService.post(
          "/api/auth/upload-profile-image",
          formData,
          token,
        );
        setAdminProfile((prev) => ({
          ...prev,
          profileImage: imageResponse.imageUrl || imageResponse.profileImage,
        }));
      }

      // Refresh profile
      await fetchAdminProfile();

      // Exit edit mode
      setIsEditing(false);
      setShowChangePassword(false);
      setImageFile(null);
      setImagePreview(null);
      setEditForm({
        ...editForm,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      addNotification(
        error.response?.data?.message || "Failed to update profile",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      addNotification("Please select an image file", "error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      addNotification("Image size should be less than 5MB", "error");
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleThemeToggle = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const handleVibrationToggle = () => {
    setVibration(!vibration);
  };

  if (loading) {
    return <div className="settings-page">Loading profile...</div>;
  }

  return (
    <div className="settings-page">
      <h1>Settings & Profile</h1>

      <div className="settings-container">
        {/* Profile Section */}
        <div className="settings-card">
          <div className="card-header">
            <h2>
              <FiUser className="header-icon" />
              Admin Profile
            </h2>
            {!isEditing && (
              <button className="btn-edit" onClick={() => setIsEditing(true)}>
                <FiEdit2 size={16} /> Edit Profile
              </button>
            )}
          </div>

          <div className="profile-content">
            <div className="profile-image-section">
              <img
                src={imagePreview || adminProfile.profileImage}
                alt="Admin"
                className="profile-avatar"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/150";
                }}
              />
              {isEditing && (
                <label className="btn-change-photo">
                  <FiUpload size={14} /> Change Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    style={{ display: "none" }}
                  />
                </label>
              )}
            </div>

            {!isEditing ? (
              <div className="profile-details">
                <div className="detail-row">
                  <FiUser className="detail-icon" />
                  <label>Name:</label>
                  <p>{adminProfile.name}</p>
                </div>
                <div className="detail-row">
                  <FiMail className="detail-icon" />
                  <label>Email:</label>
                  <p>{adminProfile.email}</p>
                </div>
                <div className="detail-row">
                  <FiPhone className="detail-icon" />
                  <label>Phone:</label>
                  <p>{adminProfile.phone || "Not provided"}</p>
                </div>
                <div className="detail-row">
                  <FiLock className="detail-icon" />
                  <label>Password:</label>
                  <p>••••••••</p>
                </div>
              </div>
            ) : (
              <div className="profile-edit-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    placeholder="Enter full name"
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                    placeholder="Enter email"
                  />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                    placeholder="Enter phone number"
                  />
                </div>

                <button
                  type="button"
                  className="btn-toggle-password"
                  onClick={() => setShowChangePassword(!showChangePassword)}
                >
                  {showChangePassword
                    ? "Cancel Password Change"
                    : "Change Password"}
                </button>

                {showChangePassword && (
                  <div className="password-change-section">
                    <div className="form-group">
                      <label>Current Password</label>
                      <input
                        type="password"
                        value={editForm.currentPassword}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            currentPassword: e.target.value,
                          })
                        }
                        placeholder="Enter current password"
                      />
                    </div>
                    <div className="form-group">
                      <label>New Password</label>
                      <input
                        type="password"
                        value={editForm.newPassword}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            newPassword: e.target.value,
                          })
                        }
                        placeholder="Enter new password"
                      />
                    </div>
                    <div className="form-group">
                      <label>Confirm New Password</label>
                      <input
                        type="password"
                        value={editForm.confirmPassword}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            confirmPassword: e.target.value,
                          })
                        }
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>
                )}

                <div className="edit-actions">
                  <button
                    className="btn-save"
                    onClick={handleProfileUpdate}
                    disabled={loading}
                  >
                    <FiSave size={16} />{" "}
                    {loading ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    className="btn-cancel"
                    onClick={() => {
                      setEditForm({
                        name: adminProfile.name,
                        email: adminProfile.email,
                        phone: adminProfile.phone,
                        currentPassword: "",
                        newPassword: "",
                        confirmPassword: "",
                      });
                      setIsEditing(false);
                      setShowChangePassword(false);
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* App Settings Section */}
        <div className="settings-card">
          <div className="card-header">
            <h2>App Settings</h2>
          </div>

          <div className="settings-options">
            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-icon">
                  {theme === "light" ? (
                    <FiSun size={24} />
                  ) : (
                    <FiMoon size={24} />
                  )}
                </div>
                <div>
                  <h3>Theme</h3>
                  <p>{theme === "light" ? "Light Mode" : "Dark Mode"}</p>
                </div>
              </div>
              <button
                className={`toggle-switch ${theme === "dark" ? "active" : ""}`}
                onClick={handleThemeToggle}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-icon">
                  {vibration ? <FiBell size={24} /> : <FiBellOff size={24} />}
                </div>
                <div>
                  <h3>Vibration</h3>
                  <p>{vibration ? "On" : "Off"} - Get haptic feedback</p>
                </div>
              </div>
              <button
                className={`toggle-switch ${vibration ? "active" : ""}`}
                onClick={handleVibrationToggle}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-icon">
                  <FiGlobe size={24} />
                </div>
                <div>
                  <h3>Language</h3>
                  <p>Select your preferred language</p>
                </div>
              </div>
              <select
                className="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="hi">हिन्दी</option>
                <option value="ur">اردو</option>
              </select>
            </div>
          </div>
        </div>

        {/* About App Section */}
        <div className="settings-card">
          <div className="card-header">
            <h2>
              <FiInfo className="header-icon" />
              About App
            </h2>
          </div>

          <div className="about-content">
            <div className="app-info">
              <h3>Play Connect Admin Panel</h3>
              <p>Version 1.0.0</p>
              <p>© 2025 Play Connect. All rights reserved.</p>
            </div>

            <div className="app-features">
              <h4>Features:</h4>
              <ul>
                <li>✓ User Management & Approval System</li>
                <li>✓ Manager & Venue Management</li>
                <li>✓ Booking History Tracking</li>
                <li>✓ Real-time Notifications</li>
                <li>✓ Dark/Light Theme Support</li>
                <li>✓ Responsive Design</li>
              </ul>
            </div>

            <div className="support-info">
              <h4>Support:</h4>
              <p>Email: support@playconnect.com</p>
              <p>Phone: +92 320 4484494</p>
              <p>Website: www.playconnect.com</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
