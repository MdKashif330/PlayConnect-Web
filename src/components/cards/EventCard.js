import React from "react";
import { Link } from "react-router-dom";
import { FiAward, FiCalendar, FiMapPin, FiUsers } from "react-icons/fi";
import StatusBadge from "../common/StatusBadge";
import { formatDate, money } from "../../utils/format";
import "./EventCard.css";

const EventCard = ({ event, to }) => {
  const spots =
    event.maxParticipants > 0
      ? event.maxParticipants - (event.currentParticipants || 0)
      : null;

  return (
    <Link to={to || `/events/${event._id}`} className="event-card card card-hover">
      <div className="event-card-head">
        <h3>{event.name}</h3>
        <StatusBadge status={event.status} />
      </div>

      {event.description && (
        <p className="event-card-desc">{event.description}</p>
      )}

      <div className="event-card-meta">
        <span>
          <FiCalendar size={13} />
          {formatDate(event.startDate)}
        </span>
        {event.venue?.name && (
          <span>
            <FiMapPin size={13} />
            {event.venue.name}
          </span>
        )}
        {event.prize && (
          <span>
            <FiAward size={13} />
            {event.prize}
          </span>
        )}
        {event.maxParticipants > 0 && (
          <span>
            <FiUsers size={13} />
            {event.currentParticipants || 0}/{event.maxParticipants} joined
          </span>
        )}
      </div>

      <div className="event-card-foot">
        <span className="event-card-fee">
          {event.entryFee > 0 ? money(event.entryFee) : "Free entry"}
        </span>
        {spots != null && (
          <span className={`badge ${spots > 0 ? "badge-role" : "badge-danger"}`}>
            {spots > 0 ? `${spots} spots left` : "Full"}
          </span>
        )}
      </div>
    </Link>
  );
};

export default EventCard;
