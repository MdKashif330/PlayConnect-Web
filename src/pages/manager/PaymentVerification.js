import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiExternalLink, FiImage } from "react-icons/fi";
import { bookingAPI, managerBookingAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { getImageUrl } from "../../config";
import { formatDate, formatDateTime, money, titleCase } from "../../utils/format";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import Modal from "../../components/common/Modal";
import "./PaymentVerification.css";

const PaymentVerification = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    bookingAPI
      .get(bookingId)
      .then(setBooking)
      .catch((error) =>
        toast.error(error.message || "Could not load this booking."),
      )
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]);

  const decide = async (isApproved, rejectionReason) => {
    setBusy(true);
    try {
      await managerBookingAPI.verifyPayment(
        bookingId,
        isApproved,
        rejectionReason,
      );
      toast.success(
        isApproved
          ? "Payment approved and booking confirmed."
          : "Payment rejected. The customer has been notified.",
      );
      navigate("/manager/bookings?tab=PAYMENT_SUBMITTED");
    } catch (error) {
      toast.error(error.message || "Could not record your decision.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader full label="Loading payment..." />;
  if (!booking)
    return (
      <EmptyState
        title="Booking not found"
        action={
          <Link to="/manager/bookings" className="btn btn-role">
            Back to bookings
          </Link>
        }
      />
    );

  const proof = booking.paymentProof ? getImageUrl(booking.paymentProof) : null;

  return (
    <div className="verify-page">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate(-1)}
      >
        <FiArrowLeft /> Back
      </button>

      <div className="page-head" style={{ marginTop: 12 }}>
        <div>
          <h1>Verify payment</h1>
          <p>
            Check the customer&apos;s proof against your account, then approve
            or reject.
          </p>
        </div>
      </div>

      <div className="verify-grid">
        <section className="card card-pad">
          <h2 className="verify-subhead">Payment proof</h2>
          {proof ? (
            <>
              <a
                href={proof}
                target="_blank"
                rel="noreferrer"
                className="verify-proof"
              >
                <img src={proof} alt="Payment proof" />
              </a>
              <a
                href={proof}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline btn-sm"
                style={{ marginTop: 12 }}
              >
                <FiExternalLink /> Open full size
              </a>
            </>
          ) : (
            <div className="media-placeholder verify-noproof">
              <FiImage size={26} />
              <span>No screenshot attached (likely a cash payment)</span>
            </div>
          )}
        </section>

        <aside className="stack">
          <section className="card card-pad">
            <h2 className="verify-subhead">Booking</h2>
            <dl className="info-list">
              <div className="info-row">
                <dt>Customer</dt>
                <dd>{booking.user?.name || "-"}</dd>
              </div>
              {booking.user?.email && (
                <div className="info-row">
                  <dt>Email</dt>
                  <dd>{booking.user.email}</dd>
                </div>
              )}
              {booking.user?.phone && (
                <div className="info-row">
                  <dt>Phone</dt>
                  <dd>{booking.user.phone}</dd>
                </div>
              )}
              <div className="info-row">
                <dt>Venue</dt>
                <dd>{booking.venue?.name}</dd>
              </div>
              <div className="info-row">
                <dt>Court</dt>
                <dd>{booking.court?.name}</dd>
              </div>
              <div className="info-row">
                <dt>Date</dt>
                <dd>{formatDate(booking.date)}</dd>
              </div>
              <div className="info-row">
                <dt>Time</dt>
                <dd>{booking.displaySlot}</dd>
              </div>
            </dl>
          </section>

          <section className="card card-pad">
            <h2 className="verify-subhead">Payment</h2>
            <dl className="info-list">
              <div className="info-row">
                <dt>Method</dt>
                <dd>{titleCase(booking.paymentMethod) || "-"}</dd>
              </div>
              {booking.transactionId && (
                <div className="info-row">
                  <dt>Transaction ID</dt>
                  <dd>{booking.transactionId}</dd>
                </div>
              )}
              {booking.paymentProofUploadedAt && (
                <div className="info-row">
                  <dt>Submitted</dt>
                  <dd>{formatDateTime(booking.paymentProofUploadedAt)}</dd>
                </div>
              )}
            </dl>

            <div className="divider" />
            <div className="verify-amount">
              <span className="muted">Amount</span>
              <strong>{money(booking.totalPrice)}</strong>
            </div>

            <div className="form-actions" style={{ marginTop: 18 }}>
              <button
                type="button"
                className="btn btn-red"
                onClick={() => setRejectOpen(true)}
                disabled={busy}
              >
                Reject
              </button>
              <button
                type="button"
                className="btn btn-green"
                style={{ flex: 1 }}
                onClick={() => decide(true)}
                disabled={busy}
              >
                {busy ? "Saving..." : "Approve & confirm"}
              </button>
            </div>
          </section>
        </aside>
      </div>

      <Modal
        open={rejectOpen}
        title="Reject this payment"
        onClose={() => setRejectOpen(false)}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setRejectOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-red"
              onClick={() => decide(false, reason.trim())}
              disabled={busy}
            >
              Reject payment
            </button>
          </>
        }
      >
        <div className="field">
          <label htmlFor="verify-reason">Reason</label>
          <textarea
            id="verify-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. The amount transferred doesn't match the booking total."
          />
        </div>
      </Modal>
    </div>
  );
};

export default PaymentVerification;
