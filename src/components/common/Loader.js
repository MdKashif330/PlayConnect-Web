import React from "react";
import "./Loader.css";

const Loader = ({ label = "Loading...", full = false, inline = false }) => (
  <div
    className={`loader ${full ? "loader-full" : ""} ${inline ? "loader-inline" : ""}`}
  >
    <span className="loader-spinner" aria-hidden="true" />
    {label && <span className="loader-label">{label}</span>}
  </div>
);

export default Loader;
