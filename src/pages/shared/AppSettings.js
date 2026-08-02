import React from "react";
import { FiGlobe, FiMoon, FiSmartphone } from "react-icons/fi";
import { useTheme } from "../../contexts/ThemeContext";
import "./AppSettings.css";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "ur", label: "اردو (Urdu)" },
];

const AppSettings = () => {
  const {
    theme,
    setTheme,
    vibration,
    setVibration,
    language,
    setLanguage,
  } = useTheme();

  return (
    <div style={{ maxWidth: 640 }}>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p>Appearance and device preferences for this browser.</p>
        </div>
      </div>

      <section className="card settings-group">
        <div className="settings-row">
          <span className="settings-icon">
            <FiMoon />
          </span>
          <div className="settings-body">
            <strong>Dark mode</strong>
            <p>Easier on the eyes for evening bookings.</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={theme === "dark"}
              onChange={(e) => setTheme(e.target.checked ? "dark" : "light")}
            />
            <span className="switch-track" />
          </label>
        </div>

        <div className="settings-row">
          <span className="settings-icon">
            <FiSmartphone />
          </span>
          <div className="settings-body">
            <strong>Haptic feedback</strong>
            <p>Vibrate on alerts, where your device supports it.</p>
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

        <div className="settings-row">
          <span className="settings-icon">
            <FiGlobe />
          </span>
          <div className="settings-body">
            <strong>Language</strong>
            <p>Interface language preference.</p>
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <p className="muted" style={{ marginTop: 16 }}>
        These preferences are saved on this device only.
      </p>
    </div>
  );
};

export default AppSettings;
