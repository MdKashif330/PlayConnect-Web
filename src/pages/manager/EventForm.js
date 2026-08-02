import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { courtAPI, eventAPI, managerAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { titleCase } from "../../utils/format";
import Loader from "../../components/common/Loader";

const emptyEvent = {
  name: "",
  description: "",
  prize: "",
  entryFee: "",
  maxParticipants: "",
  startDate: "",
  endDate: "",
  venueId: "",
  courtIds: [],
};

const EventForm = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEdit = !!eventId;

  const [form, setForm] = useState(emptyEvent);
  const [venues, setVenues] = useState([]);
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const venueList = await managerAPI.venues().catch(() => []);
        setVenues(Array.isArray(venueList) ? venueList : []);

        if (isEdit) {
          const event = await eventAPI.managerGet(eventId);
          setForm({
            name: event.name || "",
            description: event.description || "",
            prize: event.prize || "",
            entryFee: event.entryFee ?? "",
            maxParticipants: event.maxParticipants ?? "",
            startDate: String(event.startDate || "").slice(0, 10),
            endDate: String(event.endDate || "").slice(0, 10),
            venueId: event.venue?._id || event.venue || "",
            courtIds: (event.courts || []).map((c) => c._id || c),
          });
        } else if (venueList?.[0]) {
          setForm((f) => ({ ...f, venueId: venueList[0]._id }));
        }
      } catch (error) {
        toast.error(error.message || "Could not load the event.");
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  useEffect(() => {
    if (!form.venueId) {
      setCourts([]);
      return;
    }
    courtAPI
      .byVenue(form.venueId)
      .then((data) => setCourts(Array.isArray(data) ? data : []))
      .catch(() => setCourts([]));
  }, [form.venueId]);

  const toggleCourt = (courtId) =>
    setForm((f) => ({
      ...f,
      courtIds: f.courtIds.includes(courtId)
        ? f.courtIds.filter((id) => id !== courtId)
        : [...f.courtIds, courtId],
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Give the event a name.");
    if (!form.description.trim()) return toast.error("Add a description.");
    if (!form.startDate || !form.endDate)
      return toast.error("Set the start and end dates.");
    if (form.endDate < form.startDate)
      return toast.error("The end date must be on or after the start date.");
    if (!form.courtIds.length)
      return toast.error("Select at least one court for the event.");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      prize: form.prize.trim(),
      entryFee: Number(form.entryFee) || 0,
      maxParticipants: Number(form.maxParticipants) || 0,
      startDate: form.startDate,
      endDate: form.endDate,
      courtIds: form.courtIds,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await eventAPI.update(eventId, payload);
        toast.success("Event updated.");
      } else {
        await eventAPI.create(payload);
        toast.success("Event created.");
      }
      navigate("/manager/events");
    } catch (error) {
      toast.error(error.message || "Could not save the event.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader full label="Loading..." />;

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
          <h1>{isEdit ? "Edit event" : "Create an event"}</h1>
          <p>Events appear publicly so any player can register.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="stack" style={{ maxWidth: 780 }}>
        <section className="card card-pad">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="event-name">Event name *</label>
              <input
                id="event-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Ramadan Night Cup"
              />
            </div>

            <div className="field">
              <label htmlFor="event-desc">Description *</label>
              <textarea
                id="event-desc"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Format, rules, what players should bring..."
              />
            </div>

            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="event-start">Start date *</label>
                <input
                  id="event-start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="event-end">End date *</label>
                <input
                  id="event-end"
                  type="date"
                  min={form.startDate}
                  value={form.endDate}
                  onChange={(e) =>
                    setForm({ ...form, endDate: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="event-fee">Entry fee (PKR)</label>
                <input
                  id="event-fee"
                  type="number"
                  min="0"
                  value={form.entryFee}
                  onChange={(e) =>
                    setForm({ ...form, entryFee: e.target.value })
                  }
                  placeholder="0 for free entry"
                />
              </div>
              <div className="field">
                <label htmlFor="event-max">Max participants</label>
                <input
                  id="event-max"
                  type="number"
                  min="0"
                  value={form.maxParticipants}
                  onChange={(e) =>
                    setForm({ ...form, maxParticipants: e.target.value })
                  }
                  placeholder="0 for unlimited"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="event-prize">Prize</label>
              <input
                id="event-prize"
                value={form.prize}
                onChange={(e) => setForm({ ...form, prize: e.target.value })}
                placeholder="e.g. PKR 50,000 + trophy"
              />
            </div>
          </div>
        </section>

        <section className="card card-pad">
          <h2 className="section-title">Where it happens</h2>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="event-venue">Venue *</label>
              <select
                id="event-venue"
                value={form.venueId}
                onChange={(e) =>
                  setForm({ ...form, venueId: e.target.value, courtIds: [] })
                }
              >
                <option value="">Select a venue</option>
                {venues.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Courts *</label>
              {courts.length ? (
                <div className="chip-group">
                  {courts.map((c) => (
                    <button
                      type="button"
                      key={c._id}
                      className={`chip ${form.courtIds.includes(c._id) ? "active" : ""}`}
                      onClick={() => toggleCourt(c._id)}
                    >
                      {c.name} · {titleCase(c.sportType)}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="field-hint">
                  {form.venueId
                    ? "This venue has no courts yet."
                    : "Pick a venue to see its courts."}
                </span>
              )}
            </div>
          </div>
        </section>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-role" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Create event"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EventForm;
