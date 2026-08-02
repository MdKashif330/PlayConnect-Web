import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiMapPin } from "react-icons/fi";
import { bookingAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { getImageUrl } from "../../config";
import { formatDate, formatDateTime, money, titleCase } from "../../utils/format";
import StatusBadge from "../../components/common/StatusBadge";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import "./BookingDetail.css";

const STATUS_HELP = {
  PENDING: "Waiting for the venue manager to review your request.",
  AWAITING_PAYMENT:
    "The manager has requested payment. Upload your proof to confirm the slot.",
  PAYMENT_SUBMITTED: "Your payment proof is being verified by the manager.",
  CONFIRMED: "You're all set — turn up and play.",
  REJECTED: "The manager could not accept this booking.",
  CANCELLED: "This booking was cancelled.",
};

const BookingDetail = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      setBooking(await bookingAPI.get(bookingId));
    } catch (error) {
      toast.error(error.message || "Could not load this booking.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await bookingAPI.cancel(bookingId);
      toast.success("Booking cancelled.");
      setConfirmOpen(false);
      await load();
    } catch (error) {
      toast.error(error.message || "Could not cancel this booking.");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Loader full label="Loading booking..." />;
  if (!booking)
    return (
      <EmptyState
        title="Booking not found"
        description="This booking may have been removed."
        action={
          <Link to="/bookings" className="btn btn-role">
            My bookings
          </Link>
        }
      />
    );

  const canCancel = ["PENDING", "AWAITING_PAYMENT"].includes(booking.status);
  const venueImage = booking.venue?.images?.[0];

  return (
    <div className="booking-detail">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate(-1)}
      >
        <FiArrowLeft /> Back
      </button>

      <div className="booking-detail-grid">
        <div className="stack">
          <section className="card booking-detail-hero">
            {venueImage && (
              <img
                src={getImageUrl(venueImage)}
                alt=""
                className="booking-detail-image thumb"
              />
            )}
            <div className="booking-detail-hero-body">
              <div className="row-between wrap">
                <div>
                  <h1>{booking.venue?.name || "Venue"}</h1>
                  <p className="muted">
                    {booking.court?.name}
                    {booking.court?.sportType
                      ? ` · ${titleCase(booking.court.sportType)}`
                      : ""}
                  </p>
                </div>
                <StatusBadge status={booking.status} />
              </div>
              {booking.venue?.location?.address && (
                <p className="muted booking-detail-addr">
                  <FiMapPin size={13} /> {booking.venue.location.address}
                </p>
              )}
              <p className="booking-detail-help">
                {STATUS_HELP[booking.status] || ""}
              </p>
            </div>
          </section>

          <section className="card card-pad">
            <h2 className="booking-detail-subhead">Reservation</h2>
            <dl className="info-list">
              <div className="info-row">
                <dt>Date</dt>
                <dd>
                  {booking.isMultiDay
                    ? `${formatDate(booking.startDate)} → ${formatDate(booking.endDate)}`
                    : formatDate(booking.date)}
                </dd>
              </div>
              <div className="info-row">
                <dt>Time</dt>
                <dd>{booking.displaySlot || "-"}</dd>
              </div>
              <div className="info-row">
                <dt>Hours booked</dt>
                <dd>{booking.totalSlots || booking.slots?.length || 1}</dd>
              </div>
              <div className="info-row">
                <dt>Booked on</dt>
                <dd>{formatDateTime(booking.createdAt)}</dd>
              </div>
              <div className="info-row">
                <dt>Reference</dt>
                <dd>#{String(booking._id).slice(-8).toUpperCase()}</dd>
              </div>
            </dl>

            {booking.slots?.length > 1 && (
              <>
                <div className="divider" />
                <h3 className="booking-detail-subhead">Slot breakdown</h3>
                <div className="booking-detail-slots">
                  {booking.slots.map((s) => (
                    <span key={s.slotString} className="badge badge-role">
                      {s.slotString}
                    </span>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="card card-pad">
            <h2 className="booking-detail-subhead">Payment</h2>
            <dl className="info-list">
              <div className="info-row">
                <dt>Method</dt>
                <dd>{titleCase(booking.paymentMethod) || "Not selected"}</dd>
              </div>
              {booking.transactionId && (
                <div className="info-row">
                  <dt>Transaction ID</dt>
                  <dd>{booking.transactionId}</dd>
                </div>
              )}
              {booking.paymentProofUploadedAt && (
                <div className="info-row">
                  <dt>Proof uploaded</dt>
                  <dd>{formatDateTime(booking.paymentProofUploadedAt)}</dd>
                </div>
              )}
            </dl>

            {booking.paymentProof && (
              <>
                <div className="divider" />
                <img
                  src={getImageUrl(booking.paymentProof)}
                  alt="Payment proof"
                  className="booking-detail-proof"
                />
              </>
            )}

            {booking.paymentRejectionReason && (
              <div className="alert alert-danger" style={{ marginTop: 14 }}>
                <span>
                  <strong>Payment rejected:</strong>{" "}
                  {booking.paymentRejectionReason}
                </span>
              </div>
            )}

            {booking.managerNotes && (
              <div className="alert alert-info" style={{ marginTop: 14 }}>
                <span>
                  <strong>Note from the manager:</strong> {booking.managerNotes}
                </span>
              </div>
            )}
          </section>
        </div>

        <aside className="booking-detail-aside card card-pad stack">
          <div className="booking-detail-total">
            <span className="muted">Total amount</span>
            <strong>{money(booking.totalPrice)}</strong>
          </div>

          {booking.status === "AWAITING_PAYMENT" && (
            <Link
              to={`/bookings/${booking._id}/payment`}
              className="btn btn-role btn-block"
            >
              Submit payment
            </Link>
          )}

          {canCancel && (
            <button
              type="button"
              className="btn btn-red btn-block"
              onClick={() => setConfirmOpen(true)}
            >
              Cancel booking
            </button>
          )}

          {["CANCELLED", "REJECTED", "CONFIRMED"].includes(booking.status) && (
            <Link to="/refunds" className="btn btn-outline btn-block">
              Request a refund
            </Link>
          )}

          <Link
            to={`/venues/${booking.venue?._id || booking.venue}`}
            className="btn btn-outline btn-block"
          >
            View venue
          </Link>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel this booking?"
        message="Your slot will be released immediately and cannot be reclaimed."
        confirmLabel="Yes, cancel"
        danger
        busy={cancelling}
        onConfirm={handleCancel}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default BookingDetail;
