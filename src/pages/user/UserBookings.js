import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiCalendar, FiPlus } from "react-icons/fi";
import { bookingAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { todayKey } from "../../utils/format";
import BookingCard from "../../components/cards/BookingCard";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import ConfirmDialog from "../../components/common/ConfirmDialog";

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "payment", label: "Needs payment" },
  { key: "past", label: "Past" },
  { key: "cancelled", label: "Cancelled" },
];

const CANCELLABLE = ["PENDING", "AWAITING_PAYMENT"];

const UserBookings = () => {
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "upcoming";

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await bookingAPI.myBookings();
      setBookings(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.message || "Could not load your bookings.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const today = todayKey();
  const isFuture = (b) => (b.startDate || b.date) >= today;
  const isDead = (b) => ["CANCELLED", "REJECTED"].includes(b.status);

  const buckets = {
    upcoming: bookings.filter((b) => isFuture(b) && !isDead(b)),
    payment: bookings.filter((b) =>
      ["AWAITING_PAYMENT", "PAYMENT_SUBMITTED"].includes(b.status),
    ),
    past: bookings.filter((b) => !isFuture(b) && !isDead(b)),
    cancelled: bookings.filter(isDead),
  };

  const visible = buckets[tab] || [];

  const confirmCancel = async () => {
    setCancelling(true);
    try {
      await bookingAPI.cancel(cancelTarget._id);
      toast.success("Booking cancelled.");
      setCancelTarget(null);
      await load();
    } catch (error) {
      toast.error(error.message || "Could not cancel this booking.");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Loader full label="Loading your bookings..." />;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>My bookings</h1>
          <p>Track every reservation, payment and cancellation.</p>
        </div>
        <div className="page-head-actions">
          <Link to="/book" className="btn btn-role">
            <FiPlus /> New booking
          </Link>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`tab ${tab === t.key ? "active" : ""}`}
            onClick={() => setParams(t.key === "upcoming" ? {} : { tab: t.key })}
          >
            {t.label}
            {buckets[t.key].length > 0 && (
              <span className="tab-count">{buckets[t.key].length}</span>
            )}
          </button>
        ))}
      </div>

      {visible.length ? (
        <div className="stack">
          {visible.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              actions={
                <>
                  <Link
                    to={`/bookings/${booking._id}`}
                    className="btn btn-outline btn-sm"
                  >
                    Details
                  </Link>
                  {booking.status === "AWAITING_PAYMENT" && (
                    <Link
                      to={`/bookings/${booking._id}/payment`}
                      className="btn btn-role btn-sm"
                    >
                      Pay now
                    </Link>
                  )}
                  {CANCELLABLE.includes(booking.status) && (
                    <button
                      type="button"
                      className="btn btn-red btn-sm"
                      onClick={() => setCancelTarget(booking)}
                    >
                      Cancel
                    </button>
                  )}
                </>
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FiCalendar />}
          title={`No ${TABS.find((t) => t.key === tab)?.label.toLowerCase()} bookings`}
          description="When you reserve a court it will show up here."
          action={
            <Link to="/book" className="btn btn-role">
              Book a slot
            </Link>
          }
        />
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        title="Cancel this booking?"
        message={`This will release your slot at ${cancelTarget?.venue?.name || "the venue"}. You can request a refund afterwards if you already paid.`}
        confirmLabel="Yes, cancel"
        danger
        busy={cancelling}
        onConfirm={confirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
};

export default UserBookings;
