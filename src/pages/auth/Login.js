import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
} from "react-icons/fi";
import { useAuth } from "../../contexts/AuthContext";
import AuthAside from "./AuthAside";
import "./auth.css";

/** Where each role lands after a successful sign-in. */
const HOME_FOR_ROLE = {
  admin: "/admin",
  manager: "/manager",
  user: "/",
};

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const user = await login(email.trim(), password);
      const fallback = HOME_FOR_ROLE[user.role] || "/";
      // Only honour a "redirect back" target for non-admins; admin always
      // lands on its own dashboard.
      const target =
        user.role === "admin" ? "/admin" : location.state?.from || fallback;
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <AuthAside />

      <div className="auth-panel">
        <div className="auth-card">
          <Link to="/" className="auth-back">
            <FiArrowLeft /> Back to site
          </Link>

          <header>
            <h2>Welcome back</h2>
            <p>
              Sign in to book courts, manage your venues or open the admin
              portal — we&apos;ll take you to the right place automatically.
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
              <label htmlFor="login-email">Email address</label>
              <div className="auth-input">
                <FiMail />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div className="auth-input">
                <FiLock />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-role btn-block auth-submit"
              disabled={busy}
            >
              {busy ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="auth-alt">
            New to PlayConnect? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
