import React from "react";
import { titleCase } from "../../utils/format";

const TONES = {
  CONFIRMED: "badge-success",
  APPROVED: "badge-success",
  COMPLETED: "badge-success",
  PENDING: "badge-warning",
  AWAITING_PAYMENT: "badge-warning",
  PAYMENT_SUBMITTED: "badge-info",
  UPCOMING: "badge-info",
  ONGOING: "badge-success",
  REJECTED: "badge-danger",
  CANCELLED: "badge-danger",
};

const StatusBadge = ({ status }) => {
  const key = String(status || "").toUpperCase();
  return (
    <span className={`badge ${TONES[key] || "badge-neutral"}`}>
      {titleCase(status) || "Unknown"}
    </span>
  );
};

export default StatusBadge;
