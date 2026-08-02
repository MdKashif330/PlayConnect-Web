import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiEdit2, FiUsers } from "react-icons/fi";
import { eventAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { formatDate, formatDateTime, money, titleCase } from "../../utils/format";
import StatusBadge from "../../components/common/StatusBadge";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";

const ManagerEventDetail = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventAPI
      .managerGet(eventId)
      .then(setEvent)
      .catch((error) =>
        toast.error(error.message || "Could not load this event."),
      )
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  if (loading) return <Loader full label="Loading event..." />;
  if (!event)
    return (
      <EmptyState
        title="Event not found"
        action={
          <Link to="/manager/events" className="btn btn-role">
            My events
          </Link>
        }
      />
    );

  const participants = event.registeredParticipants || [];

  return (
    <div>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate(-1)}
      >
        <FiArrowLeft /> Back
      </button>

      <div className="page-head" style={{ marginTop: 12 }}>
        <div>
          <div className="row wrap" style={{ gap: 10 }}>
            <h1>{event.name}</h1>
            <StatusBadge status={event.status} />
          </div>
          <p>
            {formatDate(event.startDate)} → {formatDate(event.endDate)}
            {event.venue?.name ? ` · ${event.venue.name}` : ""}
          </p>
        </div>
        <div className="page-head-actions">
          <Link
            to={`/manager/events/${eventId}/edit`}
            className="btn btn-outline"
          >
            <FiEdit2 /> Edit
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-icon">
            <FiUsers />
          </span>
          <div>
            <div className="stat-value">
              {participants.length}
              {event.maxParticipants > 0 ? `/${event.maxParticipants}` : ""}
            </div>
            <div className="stat-label">Registered</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">₨</span>
          <div>
            <div className="stat-value">
              {event.entryFee > 0 ? money(event.entryFee) : "Free"}
            </div>
            <div className="stat-label">Entry fee</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">₨</span>
          <div>
            <div className="stat-value">
              {money((event.entryFee || 0) * participants.length)}
            </div>
            <div className="stat-label">Expected revenue</div>
          </div>
        </div>
      </div>

      {event.description && (
        <section className="card card-pad" style={{ marginBottom: 22 }}>
          <h2 className="section-title">About</h2>
          <p style={{ fontSize: 14.5, lineHeight: 1.65, whiteSpace: "pre-line" }}>
            {event.description}
          </p>
          {event.prize && (
            <>
              <div className="divider" />
              <div className="info-row">
                <span className="info-label">Prize</span>
                <span className="info-value">{event.prize}</span>
              </div>
            </>
          )}
        </section>
      )}

      <h2 className="section-title">Participants</h2>
      {participants.length ? (
        <div className="card" style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Registered</th>
                <th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((p, index) => (
                <tr key={p.userId?._id || index}>
                  <td>{p.userId?.name || "Player"}</td>
                  <td>{p.userId?.email || "-"}</td>
                  <td>{formatDateTime(p.registeredAt)}</td>
                  <td>
                    <StatusBadge status={titleCase(p.paymentStatus)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={<FiUsers />}
          title="No registrations yet"
          description="Share the event link with your regulars to get sign-ups moving."
        />
      )}
    </div>
  );
};

export default ManagerEventDetail;
