import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiCalendar, FiPlus } from "react-icons/fi";
import { managerBookingAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import BookingCard from "../../components/cards/BookingCard";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import Modal from "../../components/common/Modal";

const TABS = [
  { key: "PENDING", label: "New requests" },
  { key: "AWAITING_PAYMENT", label: "Awaiting payment" },
  { key: "PAYMENT_SUBMITTED", label: "Verify payment" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "HISTORY", label: "History" },
  { key: "RESERVATIONS", label: "Multi-day" },
];

const ManagerBookings = () => {
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "PENDING";

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let data;
      if (tab === "HISTORY") data = await managerBookingAPI.history();
      else if (tab === "RESERVATIONS")
        data = await managerBookingAPI.reservations();
      else data = await managerBookingAPI.byStatus(tab);
      setBookings(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.message || "Could not load bookings.");
      setBookings([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const requestPayment = async (booking) => {
    setBusyId(booking._id);
    try {
      await managerBookingAPI.requestPayment(booking._id);
      toast.success("Payment requested from the customer.");
      await load();
    } catch (error) {
      toast.error(error.message || "Could not request payment.");
    } finally {
      setBusyId(null);
    }
  };

  const confirmBooking = async (booking) => {
    setBusyId(booking._id);
    try {
      await managerBookingAPI.updateStatus(booking._id, "CONFIRMED");
      toast.success("Booking confirmed.");
      await load();
    } catch (error) {
      toast.error(error.message || "Could not confirm the booking.");
    } finally {
      setBusyId(null);
    }
  };

  const submitRejection = async () => {
    setBusyId(rejectTarget._id);
    try {
      await managerBookingAPI.reject(rejectTarget._id, rejectReason.trim());
      toast.success("Booking rejected.");
      setRejectTarget(null);
      setRejectReason("");
      await load();
    } catch (error) {
      toast.error(error.message || "Could not reject the booking.");
    } finally {
      setBusyId(null);
    }
  };

  const actionsFor = (booking) => {
    const busy = busyId === booking._id;

    if (booking.status === "PENDING") {
      return (
        <>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => requestPayment(booking)}
            disabled={busy}
          >
            Request payment
          </button>
          <button
            type="button"
            className="btn btn-green btn-sm"
            onClick={() => confirmBooking(booking)}
            disabled={busy}
          >
            Confirm
          </button>
          <button
            type="button"
            className="btn btn-red btn-sm"
            onClick={() => setRejectTarget(booking)}
            disabled={busy}
          >
            Reject
          </button>
        </>
      );
    }

    if (booking.status === "PAYMENT_SUBMITTED") {
      return (
        <Link
          to={`/manager/bookings/${booking._id}/verify`}
          className="btn btn-role btn-sm"
        >
          Verify payment
        </Link>
      );
    }

    if (booking.status === "AWAITING_PAYMENT") {
      return (
        <button
          type="button"
          className="btn btn-red btn-sm"
          onClick={() => setRejectTarget(booking)}
          disabled={busy}
        >
          Reject
        </button>
      );
    }

    return null;
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Bookings</h1>
          <p>Move each request from review to payment to confirmation.</p>
        </div>
        <div className="page-head-actions">
          <Link to="/manager/create-booking" className="btn btn-role">
            <FiPlus /> Manual booking
          </Link>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`tab ${tab === t.key ? "active" : ""}`}
            onClick={() => setParams({ tab: t.key })}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading bookings..." />
      ) : bookings.length ? (
        <div className="stack">
          {bookings.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              showCustomer
              actions={actionsFor(booking)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FiCalendar />}
          title={`Nothing in ${TABS.find((t) => t.key === tab)?.label.toLowerCase()}`}
          description="Bookings show up here as customers move through the flow."
        />
      )}

      <Modal
        open={!!rejectTarget}
        title="Reject this booking"
        onClose={() => setRejectTarget(null)}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setRejectTarget(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-red"
              onClick={submitRejection}
              disabled={busyId === rejectTarget?._id}
            >
              Reject booking
            </button>
          </>
        }
      >
        <div className="field">
          <label htmlFor="reject-reason">
            Reason (shared with the customer)
          </label>
          <textarea
            id="reject-reason"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. The court is under maintenance that day."
          />
        </div>
      </Modal>
    </div>
  );
};

export default ManagerBookings;
