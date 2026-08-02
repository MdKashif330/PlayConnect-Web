import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiCopy, FiUploadCloud, FiX } from "react-icons/fi";
import { bookingAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { formatDate, money, titleCase } from "../../utils/format";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import "./PaymentSubmission.css";

/** Which account field on the court belongs to which wallet. */
const ACCOUNT_FIELDS = {
  easypaisa: ["easypaisaNumber", "accountTitle"],
  jazzcash: ["jazzcashNumber", "accountTitle"],
  bank: ["bankName", "accountNumber", "accountTitle"],
};

const FIELD_LABELS = {
  easypaisaNumber: "EasyPaisa number",
  jazzcashNumber: "JazzCash number",
  bankName: "Bank",
  accountNumber: "Account number",
  accountTitle: "Account title",
};

const PaymentSubmission = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileRef = useRef(null);

  const [booking, setBooking] = useState(null);
  const [methods, setMethods] = useState([]);
  const [accountDetails, setAccountDetails] = useState({});
  const [method, setMethod] = useState("cash");
  const [transactionId, setTransactionId] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [bookingData, methodData] = await Promise.all([
          bookingAPI.get(bookingId),
          bookingAPI.paymentMethods(bookingId),
        ]);
        setBooking(bookingData);
        const list = methodData?.paymentMethods?.length
          ? methodData.paymentMethods
          : ["cash"];
        setMethods(list);
        setAccountDetails(methodData?.accountDetails || {});
        setMethod(bookingData.paymentMethod || list[0]);
      } catch (error) {
        toast.error(error.message || "Could not load payment details.");
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]);

  const pickFile = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5 MB.");
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const copy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied to clipboard.");
    } catch {
      toast.error("Could not copy.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (method !== "cash" && !file) {
      toast.error("Attach a screenshot of your transfer.");
      return;
    }

    setSubmitting(true);
    try {
      await bookingAPI.submitPayment(bookingId, {
        paymentMethod: method,
        transactionId: transactionId.trim(),
        file,
      });
      toast.success("Payment submitted. The manager will verify it shortly.");
      navigate(`/bookings/${bookingId}`);
    } catch (error) {
      toast.error(error.message || "Could not submit your payment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader full label="Loading payment details..." />;
  if (!booking)
    return (
      <EmptyState
        title="Booking not found"
        action={
          <Link to="/bookings" className="btn btn-role">
            My bookings
          </Link>
        }
      />
    );

  const fields = (ACCOUNT_FIELDS[method] || [])
    .map((key) => [key, accountDetails?.[key]])
    .filter(([, value]) => value);

  return (
    <div className="payment-page">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate(-1)}
      >
        <FiArrowLeft /> Back
      </button>

      <div className="page-head" style={{ marginTop: 12 }}>
        <div>
          <h1>Submit payment</h1>
          <p>
            {booking.venue?.name} · {booking.court?.name} ·{" "}
            {formatDate(booking.date)} · {booking.displaySlot}
          </p>
        </div>
      </div>

      <form className="payment-grid" onSubmit={handleSubmit}>
        <div className="stack">
          <section className="card card-pad">
            <h2 className="payment-subhead">Choose a method</h2>
            <div className="payment-methods">
              {methods.map((m) => (
                <button
                  type="button"
                  key={m}
                  className={`payment-method ${method === m ? "active" : ""}`}
                  onClick={() => setMethod(m)}
                >
                  <span className={`payment-method-dot m-${m}`} />
                  {titleCase(m)}
                </button>
              ))}
            </div>

            {method === "cash" ? (
              <div className="alert alert-info" style={{ marginTop: 18 }}>
                <span>
                  Pay {money(booking.totalPrice)} in cash at the venue. Submit
                  below so the manager knows to expect you.
                </span>
              </div>
            ) : fields.length ? (
              <>
                <div className="divider" />
                <h3 className="payment-subhead">Send payment to</h3>
                <dl className="info-list">
                  {fields.map(([key, value]) => (
                    <div className="info-row" key={key}>
                      <dt>{FIELD_LABELS[key] || key}</dt>
                      <dd className="payment-copy">
                        {value}
                        <button
                          type="button"
                          onClick={() => copy(value)}
                          aria-label="Copy"
                        >
                          <FiCopy size={13} />
                        </button>
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <div className="alert alert-warning" style={{ marginTop: 18 }}>
                <span>
                  The manager hasn&apos;t published account details for this
                  method. Contact the venue before transferring.
                </span>
              </div>
            )}
          </section>

          {method !== "cash" && (
            <section className="card card-pad">
              <h2 className="payment-subhead">Proof of payment</h2>

              {preview ? (
                <div className="payment-preview">
                  <img src={preview} alt="Payment proof preview" />
                  <button type="button" onClick={clearFile} aria-label="Remove">
                    <FiX />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="payment-dropzone"
                  onClick={() => fileRef.current?.click()}
                >
                  <FiUploadCloud size={26} />
                  <strong>Upload a screenshot</strong>
                  <span>PNG or JPG, up to 5 MB</span>
                </button>
              )}

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={pickFile}
              />

              <div className="field" style={{ marginTop: 16 }}>
                <label htmlFor="txn">Transaction ID (optional)</label>
                <input
                  id="txn"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g. TXN-4820913"
                />
              </div>
            </section>
          )}
        </div>

        <aside className="card card-pad payment-summary">
          <h2 className="payment-subhead">Amount due</h2>
          <div className="payment-amount">{money(booking.totalPrice)}</div>
          <dl className="info-list" style={{ marginTop: 14 }}>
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

          <button
            type="submit"
            className="btn btn-role btn-block"
            style={{ marginTop: 18 }}
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit payment"}
          </button>
          <p className="field-hint" style={{ marginTop: 10 }}>
            The manager verifies your payment and confirms the booking.
          </p>
        </aside>
      </form>
    </div>
  );
};

export default PaymentSubmission;
