import React from "react";
import {
  FiCalendar,
  FiClock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiUser,
} from "react-icons/fi";
import StatusBadge from "../common/StatusBadge";
import { formatDate, money } from "../../utils/format";
import "./BookingCard.css";

/**
 * One booking row, shared by the player's booking list and the manager's
 * pipeline. `showCustomer` adds the booker's contact details for managers.
 */
const BookingCard = ({ booking, showCustomer = false, actions, onClick }) => {
  const venueName = booking.venue?.name || "Venue";
  const courtName = booking.court?.name || "Court";
  const dateLabel = booking.isMultiDay
    ? `${formatDate(booking.startDate)} → ${formatDate(booking.endDate)}`
    : formatDate(booking.date);

  return (
    <div
      className={`booking-card card ${onClick ? "clickable" : ""}`}
      onClick={onClick}
    >
      <div className="booking-card-head">
        <div>
          <h3>{venueName}</h3>
          <p className="muted">
            {courtName}
            {booking.court?.sportType ? ` · ${booking.court.sportType}` : ""}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="booking-card-meta">
        <span>
          <FiCalendar size={13} />
          {dateLabel}
        </span>
        <span>
          <FiClock size={13} />
          {booking.displaySlot || "-"}
          {booking.slotCount > 1 ? ` (${booking.slotCount} hrs)` : ""}
        </span>
        {booking.venue?.location?.address && (
          <span>
            <FiMapPin size={13} />
            {booking.venue.location.address}
          </span>
        )}
      </div>

      {showCustomer && booking.user && (
        <div className="booking-card-customer">
          <span>
            <FiUser size={13} />
            {booking.user.name}
          </span>
          {booking.user.email && (
            <span>
              <FiMail size={13} />
              {booking.user.email}
            </span>
          )}
          {booking.user.phone && (
            <span>
              <FiPhone size={13} />
              {booking.user.phone}
            </span>
          )}
        </div>
      )}

      {booking.paymentRejectionReason && (
        <p className="booking-card-reason">
          Payment rejected: {booking.paymentRejectionReason}
        </p>
      )}

      <div className="booking-card-foot">
        <span className="booking-card-price">{money(booking.totalPrice)}</span>
        {actions && (
          <div
            className="booking-card-actions"
            onClick={(e) => e.stopPropagation()}
          >
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingCard;
