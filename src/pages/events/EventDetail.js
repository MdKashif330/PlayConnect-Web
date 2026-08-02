import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiAward,
  FiCalendar,
  FiDollarSign,
  FiMapPin,
  FiUsers,
} from "react-icons/fi";
import { eventAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { formatDate, money } from "../../utils/format";
import StatusBadge from "../../components/common/StatusBadge";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import "./EventDetail.css";

const EventDetail = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isUser, user } = useAuth();
  const { toast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await eventAPI.publicGet(eventId);
      setEvent(data);
    } catch (error) {
      toast.error(error.message || "Could not load this event.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loader full label="Loading event..." />;
  if (!event)
    return (
      <EmptyState
        title="Event not found"
        description="This event may have been cancelled or removed."
        action={
          <Link to="/events" className="btn btn-role">
            All events
          </Link>
        }
      />
    );

  const registered = (event.registeredParticipants || []).some(
    (p) => String(p.userId?._id || p.userId) === String(user?._id || user?.id),
  );
  const joined = event.currentParticipants ?? event.registeredParticipants?.length ?? 0;
  const spotsLeft =
    event.maxParticipants > 0 ? event.maxParticipants - joined : null;

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/events/${eventId}` } });
      return;
    }
    setBusy(true);
    try {
      if (registered) {
        await eventAPI.unregister(eventId);
        toast.info("Registration cancelled.");
      } else {
        await eventAPI.register(eventId);
        toast.success("You're registered. See you there!");
      }
      await load();
    } catch (error) {
      toast.error(error.message || "Could not update your registration.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="event-detail">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate(-1)}
      >
        <FiArrowLeft /> Back
      </button>

      <div className="event-detail-grid">
        <div className="stack">
          <section className="card card-pad">
            <div className="row-between wrap">
              <h1 className="event-detail-title">{event.name}</h1>
              <StatusBadge status={event.status} />
            </div>
            {event.description && (
              <p className="event-detail-desc">{event.description}</p>
            )}
          </section>

          <section className="card card-pad">
            <h2 className="event-detail-subhead">Event details</h2>
            <dl className="info-list">
              <div className="info-row">
                <dt>
                  <FiCalendar size={13} /> Starts
                </dt>
                <dd>{formatDate(event.startDate)}</dd>
              </div>
              <div className="info-row">
                <dt>
                  <FiCalendar size={13} /> Ends
                </dt>
                <dd>{formatDate(event.endDate)}</dd>
              </div>
              {event.venue?.name && (
                <div className="info-row">
                  <dt>
                    <FiMapPin size={13} /> Venue
                  </dt>
                  <dd>{event.venue.name}</dd>
                </div>
              )}
              {event.courts?.length > 0 && (
                <div className="info-row">
                  <dt>Courts</dt>
                  <dd>{event.courts.map((c) => c.name || c).join(", ")}</dd>
                </div>
              )}
              <div className="info-row">
                <dt>
                  <FiDollarSign size={13} /> Entry fee
                </dt>
                <dd>{event.entryFee > 0 ? money(event.entryFee) : "Free"}</dd>
              </div>
              {event.prize && (
                <div className="info-row">
                  <dt>
                    <FiAward size={13} /> Prize
                  </dt>
                  <dd>{event.prize}</dd>
                </div>
              )}
              <div className="info-row">
                <dt>
                  <FiUsers size={13} /> Participants
                </dt>
                <dd>
                  {joined}
                  {event.maxParticipants > 0 ? ` / ${event.maxParticipants}` : ""}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="event-detail-aside card card-pad stack">
          <div>
            <span className="event-detail-fee">
              {event.entryFee > 0 ? money(event.entryFee) : "Free entry"}
            </span>
            {spotsLeft != null && (
              <p className="muted">
                {spotsLeft > 0
                  ? `${spotsLeft} spot${spotsLeft === 1 ? "" : "s"} remaining`
                  : "This event is full"}
              </p>
            )}
          </div>

          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                state={{ from: `/events/${eventId}` }}
                className="btn btn-role btn-block"
              >
                Log in to register
              </Link>
              <Link to="/register" className="btn btn-outline btn-block">
                Create an account
              </Link>
            </>
          ) : isUser ? (
            <button
              type="button"
              className={`btn btn-block ${registered ? "btn-outline" : "btn-role"}`}
              onClick={handleRegister}
              disabled={busy || (!registered && spotsLeft === 0)}
            >
              {busy
                ? "Working..."
                : registered
                  ? "Cancel registration"
                  : spotsLeft === 0
                    ? "Event full"
                    : "Register now"}
            </button>
          ) : (
            <p className="muted">
              Only player accounts can register for events.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
};

export default EventDetail;
