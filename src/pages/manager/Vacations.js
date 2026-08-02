import React, { useCallback, useEffect, useState } from "react";
import { FiEdit2, FiPlus, FiTrash2, FiUmbrella } from "react-icons/fi";
import { managerAPI, vacationAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { formatDate, todayKey } from "../../utils/format";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import "./Vacations.css";

const emptyForm = { venueId: "", startDate: "", endDate: "", reason: "" };

const Vacations = () => {
  const { toast } = useToast();

  const [vacations, setVacations] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [vacationData, venueData] = await Promise.all([
        vacationAPI.list().catch(() => []),
        managerAPI.venues().catch(() => []),
      ]);
      setVacations(Array.isArray(vacationData) ? vacationData : []);
      setVenues(Array.isArray(venueData) ? venueData : []);
    } catch (error) {
      toast.error(error.message || "Could not load vacations.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, venueId: venues[0]?._id || "" });
    setFormOpen(true);
  };

  const openEdit = (vacation) => {
    setEditing(vacation);
    setForm({
      venueId: vacation.venue?._id || vacation.venue,
      startDate: String(vacation.startDate).slice(0, 10),
      endDate: String(vacation.endDate).slice(0, 10),
      reason: vacation.reason || "",
    });
    setFormOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.venueId) return toast.error("Choose a venue.");
    if (!form.startDate || !form.endDate)
      return toast.error("Pick a start and end date.");
    if (form.endDate < form.startDate)
      return toast.error("The end date must be on or after the start date.");
    if (!form.reason.trim()) return toast.error("Add a reason.");

    setBusy(true);
    try {
      if (editing) {
        await vacationAPI.update(editing._id, {
          startDate: form.startDate,
          endDate: form.endDate,
          reason: form.reason.trim(),
        });
        toast.success("Closure updated.");
      } else {
        await vacationAPI.create({
          venueId: form.venueId,
          startDate: form.startDate,
          endDate: form.endDate,
          reason: form.reason.trim(),
        });
        toast.success("Closure added — those dates are now unbookable.");
      }
      setFormOpen(false);
      await load();
    } catch (error) {
      toast.error(error.message || "Could not save the closure.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await vacationAPI.remove(deleteTarget._id);
      toast.success("Closure removed.");
      setDeleteTarget(null);
      await load();
    } catch (error) {
      toast.error(error.message || "Could not remove the closure.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader full label="Loading closures..." />;

  const now = new Date().setHours(0, 0, 0, 0);
  const upcoming = vacations.filter((v) => new Date(v.endDate) >= now);
  const past = vacations.filter((v) => new Date(v.endDate) < now);

  const renderRow = (vacation, isPast) => (
    <div className={`vacation-row card ${isPast ? "past" : ""}`} key={vacation._id}>
      <span className="vacation-icon">
        <FiUmbrella />
      </span>
      <div className="vacation-body">
        <strong>{vacation.venue?.name || "Venue"}</strong>
        <p className="muted">
          {formatDate(vacation.startDate)} → {formatDate(vacation.endDate)}
        </p>
        <p className="vacation-reason">{vacation.reason}</p>
      </div>
      {!isPast && (
        <div className="row">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => openEdit(vacation)}
          >
            <FiEdit2 />
          </button>
          <button
            type="button"
            className="btn btn-red btn-sm"
            onClick={() => setDeleteTarget(vacation)}
          >
            <FiTrash2 />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Vacations &amp; closures</h1>
          <p>Block dates when a venue is closed — slots vanish for players.</p>
        </div>
        <div className="page-head-actions">
          <button
            type="button"
            className="btn btn-role"
            onClick={openCreate}
            disabled={!venues.length}
          >
            <FiPlus /> Add closure
          </button>
        </div>
      </div>

      {!venues.length ? (
        <EmptyState
          title="Add a venue first"
          description="Closures apply to a specific venue, so you need at least one."
        />
      ) : upcoming.length || past.length ? (
        <div className="stack">
          {upcoming.length > 0 && (
            <>
              <h2 className="section-title">Upcoming</h2>
              {upcoming.map((v) => renderRow(v, false))}
            </>
          )}
          {past.length > 0 && (
            <>
              <h2 className="section-title" style={{ marginTop: 20 }}>
                Past
              </h2>
              {past.map((v) => renderRow(v, true))}
            </>
          )}
        </div>
      ) : (
        <EmptyState
          icon={<FiUmbrella />}
          title="No closures scheduled"
          description="Add one when a ground is under maintenance or closed for a holiday."
          action={
            <button type="button" className="btn btn-role" onClick={openCreate}>
              <FiPlus /> Add closure
            </button>
          }
        />
      )}

      <Modal
        open={formOpen}
        title={editing ? "Edit closure" : "Add a closure"}
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="vacation-form"
              className="btn btn-role"
              disabled={busy}
            >
              {busy ? "Saving..." : "Save closure"}
            </button>
          </>
        }
      >
        <form id="vacation-form" className="form-grid" onSubmit={save}>
          <div className="field">
            <label htmlFor="vac-venue">Venue *</label>
            <select
              id="vac-venue"
              value={form.venueId}
              onChange={(e) => setForm({ ...form, venueId: e.target.value })}
              disabled={!!editing}
            >
              {venues.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-grid form-grid-2">
            <div className="field">
              <label htmlFor="vac-start">Start date *</label>
              <input
                id="vac-start"
                type="date"
                min={todayKey()}
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="vac-end">End date *</label>
              <input
                id="vac-end"
                type="date"
                min={form.startDate || todayKey()}
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="vac-reason">Reason *</label>
            <input
              id="vac-reason"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="e.g. Ground maintenance"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Remove this closure?"
        message="Those dates become bookable again immediately."
        confirmLabel="Remove"
        danger
        busy={busy}
        onConfirm={remove}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Vacations;
