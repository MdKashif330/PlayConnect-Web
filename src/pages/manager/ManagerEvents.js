import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiEdit2, FiPlus, FiTrash2, FiZap } from "react-icons/fi";
import { eventAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { formatDate, money } from "../../utils/format";
import StatusBadge from "../../components/common/StatusBadge";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import "./ManagerEvents.css";

const ManagerEvents = () => {
  const { toast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await eventAPI.managerList();
      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.message || "Could not load your events.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async () => {
    setBusy(true);
    try {
      await eventAPI.remove(deleteTarget._id);
      toast.success("Event deleted.");
      setDeleteTarget(null);
      await load();
    } catch (error) {
      toast.error(error.message || "Could not delete the event.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader full label="Loading events..." />;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Events</h1>
          <p>Tournaments and open games hosted at your venues.</p>
        </div>
        <div className="page-head-actions">
          <Link to="/manager/events/new" className="btn btn-role">
            <FiPlus /> Create event
          </Link>
        </div>
      </div>

      {events.length ? (
        <div className="stack">
          {events.map((event) => {
            const joined =
              event.currentParticipants ??
              event.registeredParticipants?.length ??
              0;
            return (
              <div className="mgr-event card" key={event._id}>
                <div className="mgr-event-body">
                  <div className="row wrap" style={{ gap: 10 }}>
                    <h3>{event.name}</h3>
                    <StatusBadge status={event.status} />
                  </div>
                  <p className="muted">
                    {formatDate(event.startDate)} → {formatDate(event.endDate)}
                    {event.venue?.name ? ` · ${event.venue.name}` : ""}
                  </p>
                  <div className="mgr-event-meta">
                    <span>
                      {joined}
                      {event.maxParticipants > 0
                        ? `/${event.maxParticipants}`
                        : ""}{" "}
                      registered
                    </span>
                    <span>
                      {event.entryFee > 0 ? money(event.entryFee) : "Free entry"}
                    </span>
                    {event.prize && <span>Prize: {event.prize}</span>}
                  </div>
                </div>

                <div className="mgr-event-actions">
                  <Link
                    to={`/manager/events/${event._id}`}
                    className="btn btn-outline btn-sm"
                  >
                    View
                  </Link>
                  <Link
                    to={`/manager/events/${event._id}/edit`}
                    className="btn btn-outline btn-sm"
                  >
                    <FiEdit2 />
                  </Link>
                  <button
                    type="button"
                    className="btn btn-red btn-sm"
                    onClick={() => setDeleteTarget(event)}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<FiZap />}
          title="No events yet"
          description="Run a tournament to fill quiet slots and bring new players to your venue."
          action={
            <Link to="/manager/events/new" className="btn btn-role">
              <FiPlus /> Create event
            </Link>
          }
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.name}?`}
        message="Registered participants will lose their spot. This cannot be undone."
        confirmLabel="Delete event"
        danger
        busy={busy}
        onConfirm={remove}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default ManagerEvents;
