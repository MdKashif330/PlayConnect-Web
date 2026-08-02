import React, { useCallback, useEffect, useState } from "react";
import { FiRotateCcw, FiUploadCloud, FiX } from "react-icons/fi";
import { bookingAPI, refundAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { formatDate, formatDateTime, money, titleCase } from "../../utils/format";
import StatusBadge from "../../components/common/StatusBadge";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import Modal from "../../components/common/Modal";
import "./Refunds.css";

/** Only these booking outcomes can be refunded. */
const REFUNDABLE = ["CANCELLED", "REJECTED", "CONFIRMED"];
const ACCOUNT_TYPES = ["easypaisa", "jazzcash", "bank"];

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const Refunds = () => {
  const { toast } = useToast();

  const [refunds, setRefunds] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    reason: "",
    accountType: "easypaisa",
    accountNumber: "",
    accountHolderName: "",
    proofImage: null,
  });

  const load = useCallback(async () => {
    try {
      const [refundData, bookingData] = await Promise.all([
        refundAPI.mine().catch(() => ({ refunds: [] })),
        bookingAPI.myBookings().catch(() => []),
      ]);
      setRefunds(refundData?.refunds || []);
      setBookings(Array.isArray(bookingData) ? bookingData : []);
    } catch (error) {
      toast.error(error.message || "Could not load refunds.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const requestedIds = new Set(
    refunds.map((r) => String(r.booking?._id || r.booking)),
  );
  const eligible = bookings.filter(
    (b) => REFUNDABLE.includes(b.status) && !requestedIds.has(String(b._id)),
  );

  const openForm = (booking) => {
    setTarget(booking);
    setForm({
      reason: "",
      accountType: "easypaisa",
      accountNumber: "",
      accountHolderName: "",
      proofImage: null,
    });
  };

  const pickProof = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Proof image must be under 2 MB.");
      return;
    }
    const dataUrl = await readAsDataUrl(file);
    setForm((f) => ({ ...f, proofImage: dataUrl }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.reason.trim()) {
      toast.error("Tell us why you're requesting a refund.");
      return;
    }
    if (!form.accountNumber.trim() || !form.accountHolderName.trim()) {
      toast.error("Enter the account number and holder name.");
      return;
    }

    setSubmitting(true);
    try {
      await refundAPI.create({
        bookingId: target._id,
        reason: form.reason.trim(),
        bookingStatus: target.status,
        proofImage: form.proofImage,
        accountDetails: {
          accountType: form.accountType,
          accountNumber: form.accountNumber.trim(),
          accountHolderName: form.accountHolderName.trim(),
        },
      });
      toast.success("Refund request submitted.");
      setTarget(null);
      await load();
    } catch (error) {
      toast.error(error.message || "Could not submit the request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader full label="Loading refunds..." />;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Refunds</h1>
          <p>Request money back on cancelled or rejected bookings.</p>
        </div>
      </div>

      {eligible.length > 0 && (
        <section style={{ marginBottom: 30 }}>
          <h2 className="section-title">Eligible bookings</h2>
          <div className="stack">
            {eligible.map((booking) => (
              <div className="refund-row card" key={booking._id}>
                <div>
                  <strong>{booking.venue?.name}</strong>
                  <p className="muted">
                    {booking.court?.name} · {formatDate(booking.date)} ·{" "}
                    {booking.displaySlot}
                  </p>
                </div>
                <div className="refund-row-right">
                  <StatusBadge status={booking.status} />
                  <span className="refund-amount">
                    {money(booking.totalPrice)}
                  </span>
                  <button
                    type="button"
                    className="btn btn-role btn-sm"
                    onClick={() => openForm(booking)}
                  >
                    Request refund
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="section-title">Your requests</h2>
        {refunds.length ? (
          <div className="stack">
            {refunds.map((refund) => (
              <div className="refund-row card" key={refund._id}>
                <div>
                  <strong>{refund.venue?.name || "Venue"}</strong>
                  <p className="muted">{refund.reason}</p>
                  <p className="muted">
                    Requested {formatDateTime(refund.createdAt)}
                    {refund.accountDetails?.accountType
                      ? ` · ${titleCase(refund.accountDetails.accountType)} ${refund.accountDetails.accountNumber}`
                      : ""}
                  </p>
                  {refund.adminResponse && (
                    <p className="refund-response">
                      Manager response: {refund.adminResponse}
                    </p>
                  )}
                </div>
                <div className="refund-row-right">
                  <StatusBadge status={refund.status} />
                  <span className="refund-amount">{money(refund.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FiRotateCcw />}
            title="No refund requests"
            description="If a booking is cancelled or rejected you can claim your money back here."
          />
        )}
      </section>

      <Modal
        open={!!target}
        title="Request a refund"
        onClose={() => setTarget(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setTarget(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="refund-form"
              className="btn btn-role"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit request"}
            </button>
          </>
        }
      >
        <form id="refund-form" className="form-grid" onSubmit={submit}>
          <div className="alert alert-info">
            <span>
              Refunding {money(target?.totalPrice)} for{" "}
              {target?.venue?.name} on {formatDate(target?.date)}.
            </span>
          </div>

          <div className="field">
            <label htmlFor="refund-reason">Reason *</label>
            <textarea
              id="refund-reason"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Why are you requesting this refund?"
            />
          </div>

          <div className="field">
            <label>Send the refund to</label>
            <div className="chip-group">
              {ACCOUNT_TYPES.map((type) => (
                <button
                  type="button"
                  key={type}
                  className={`chip ${form.accountType === type ? "active" : ""}`}
                  onClick={() => setForm({ ...form, accountType: type })}
                >
                  {titleCase(type)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-grid form-grid-2">
            <div className="field">
              <label htmlFor="refund-account">Account number *</label>
              <input
                id="refund-account"
                value={form.accountNumber}
                onChange={(e) =>
                  setForm({ ...form, accountNumber: e.target.value })
                }
                placeholder={
                  form.accountType === "bank" ? "IBAN or account no." : "03xxxxxxxxx"
                }
              />
            </div>
            <div className="field">
              <label htmlFor="refund-holder">Account holder *</label>
              <input
                id="refund-holder"
                value={form.accountHolderName}
                onChange={(e) =>
                  setForm({ ...form, accountHolderName: e.target.value })
                }
                placeholder="Name on the account"
              />
            </div>
          </div>

          <div className="field">
            <label>Payment proof (optional)</label>
            {form.proofImage ? (
              <div className="refund-proof">
                <img src={form.proofImage} alt="Refund proof" />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, proofImage: null })}
                >
                  <FiX />
                </button>
              </div>
            ) : (
              <label className="refund-upload">
                <FiUploadCloud size={20} />
                <span>Attach your original payment receipt</span>
                <input type="file" accept="image/*" hidden onChange={pickProof} />
              </label>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Refunds;
