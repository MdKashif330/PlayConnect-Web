import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiEye,
  FiEyeOff,
  FiHome,
  FiLock,
  FiMail,
  FiUser,
} from "react-icons/fi";
import { authAPI } from "../../services/api";
import AuthAside from "./AuthAside";
import "./auth.css";

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const validate = () => {
    if (!form.name.trim()) return "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      return "Enter a valid email address.";
    // Mirrors the backend rule so the web never rejects a signup the mobile
    // app would accept.
    if (form.password.length < 6)
      return "Password must be at least 6 characters.";
    if (form.password !== form.confirmPassword)
      return "Passwords do not match.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const message = validate();
    if (message) {
      setError(message);
      return;
    }

    setBusy(true);
    setError("");
    try {
      await authAPI.sendRegistrationOtp({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
      });
      navigate("/verify-otp", {
        state: { email: form.email.trim().toLowerCase(), role: form.role },
      });
    } catch (err) {
      setError(err.message || "Could not start registration.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <AuthAside
        title="Create your PlayConnect account."
        subtitle="Players book courts in seconds. Managers list venues, take payments and run events. Same account, one signup."
      />

      <div className="auth-panel">
        <div className="auth-card">
          <Link to="/" className="auth-back">
            <FiArrowLeft /> Back to site
          </Link>

          <header>
            <h2>Get started</h2>
            <p>
              We&apos;ll email you a 6-digit code to verify your address — no
              admin approval needed.
            </p>
          </header>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && (
              <div className="auth-error">
                <FiAlertCircle />
                <span>{error}</span>
              </div>
            )}

            <div className="field">
              <label>I want to join as</label>
              <div className="auth-role">
                <button
                  type="button"
                  className={`auth-role-option ${form.role === "user" ? "active" : ""}`}
                  onClick={() => setForm({ ...form, role: "user" })}
                >
                  <FiUser />
                  <strong>Player</strong>
                  <span>Find grounds and book slots</span>
                </button>
                <button
                  type="button"
                  className={`auth-role-option ${form.role === "manager" ? "active" : ""}`}
                  onClick={() => setForm({ ...form, role: "manager" })}
                >
                  <FiHome />
                  <strong>Venue manager</strong>
                  <span>List venues and take bookings</span>
                </button>
              </div>
            </div>

            <div className="field">
              <label htmlFor="reg-name">Full name</label>
              <div className="auth-input">
                <FiUser />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={set("name")}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email address</label>
              <div className="auth-input">
                <FiMail />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={set("email")}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="reg-password">Password</label>
              <div className="auth-input">
                <FiLock />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={form.password}
                  onChange={set("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              <span className="field-hint">
                Use upper and lower case letters plus a number.
              </span>
            </div>

            <div className="field">
              <label htmlFor="reg-confirm">Confirm password</label>
              <div className="auth-input">
                <FiLock />
                <input
                  id="reg-confirm"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  value={form.confirmPassword}
                  onChange={set("confirmPassword")}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-role btn-block auth-submit"
              disabled={busy}
            >
              {busy ? "Sending code..." : "Send verification code"}
            </button>
          </form>

          <p className="auth-alt">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
