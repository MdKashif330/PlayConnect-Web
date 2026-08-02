import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiCalendar } from "react-icons/fi";
import { courtAPI, managerBookingAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import BookingCard from "../../components/cards/BookingCard";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";

const STATUSES = [
  { key: "", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "AWAITING_PAYMENT", label: "Awaiting payment" },
  { key: "PAYMENT_SUBMITTED", label: "Payment submitted" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "CANCELLED", label: "Cancelled" },
];

const CourtBookings = () => {
  const { courtId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [court, setCourt] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    courtAPI
      .get(courtId)
      .then(setCourt)
      .catch(() => {});
  }, [courtId]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await managerBookingAPI.courtBookings(courtId, status);
      setBookings(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.message || "Could not load bookings.");
      setBookings([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courtId, status]);

  useEffect(() => {
    load();
  }, [load]);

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
          <h1>{court?.name || "Court"} bookings</h1>
          <p>Every reservation made on this court.</p>
        </div>
      </div>

      <div className="tabs">
        {STATUSES.map((s) => (
          <button
            key={s.key || "all"}
            type="button"
            className={`tab ${status === s.key ? "active" : ""}`}
            onClick={() => setStatus(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading bookings..." />
      ) : bookings.length ? (
        <div className="stack">
          {bookings.map((booking) => (
            <BookingCard key={booking._id} booking={booking} showCustomer />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FiCalendar />}
          title="No bookings found"
          description="Try a different status filter."
        />
      )}
    </div>
  );
};

export default CourtBookings;
