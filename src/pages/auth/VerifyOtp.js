import React, { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckCircle,
  FiShield,
} from "react-icons/fi";
import { authAPI } from "../../services/api";
import AuthAside from "./AuthAside";
import "./auth.css";

const RESEND_SECONDS = 45;

const VerifyOtp = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const email = state?.email;

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  if (!email) return <Navigate to="/register" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (otp.trim().length !== 6) {
      setError("Enter the 6-digit code from your email.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await authAPI.completeRegistration(email, otp.trim());
      navigate("/login", {
        replace: true,
        state: { verified: true },
      });
    } catch (err) {
      setError(err.message || "Verification failed. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    try {
      await authAPI.resendRegistrationOtp(email);
      setInfo("A new code is on its way to your inbox.");
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(err.message || "Could not resend the code.");
    }
  };

  return (
    <div className="auth">
      <AuthAside
        title="Check your inbox."
        subtitle="Verifying your email keeps PlayConnect free of fake accounts, and gets you playing right away."
      />

      <div className="auth-panel">
        <div className="auth-card">
          <Link to="/register" className="auth-back">
            <FiArrowLeft /> Back to signup
          </Link>

          <header>
            <h2>Verify your email</h2>
            <p>
              We sent a 6-digit code to <span className="otp-email">{email}</span>.
              It expires in 10 minutes.
            </p>
          </header>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && (
              <div className="auth-error">
                <FiAlertCircle />
                <span>{error}</span>
              </div>
            )}
            {info && (
              <div className="auth-note">
                <FiCheckCircle />
                <span>{info}</span>
              </div>
            )}

            <div className="field">
              <label htmlFor="otp">Verification code</label>
              <div className="auth-input otp-input">
                <FiShield />
                <input
                  id="otp"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-role btn-block auth-submit"
              disabled={busy}
            >
              {busy ? "Verifying..." : "Verify and continue"}
            </button>
          </form>

          <div className="auth-alt otp-resend">
            <span>Didn&apos;t get it?</span>
            <button type="button" onClick={handleResend} disabled={cooldown > 0}>
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
