import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FiAlertTriangle,
  FiCheck,
  FiChevronLeft,
  FiImage,
  FiInfo,
  FiMapPin,
  FiUmbrella,
} from "react-icons/fi";
import {
  bookingAPI,
  courtAPI,
  managerAPI,
  vacationAPI,
  venueAPI,
} from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { getImageUrl } from "../../config";
import { money, titleCase, todayKey } from "../../utils/format";
import {
  ALL_TIME_SLOTS,
  buildSlotStatus,
  formatSlotGroup,
  groupConsecutiveSlots,
} from "../../utils/slots";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import "./CreateBooking.css";

const STEPS = ["Venue", "Court", "Date & time", "Confirm"];
const PAYMENT_METHODS = ["cash", "easypaisa", "jazzcash", "bank"];

/**
 * Four-step booking flow. `mode="manager"` restricts the venue list to the
 * signed-in manager's own venues so they can book for walk-in customers.
 */
const CreateBooking = ({ mode = "user" }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const isManagerMode = mode === "manager";
  const preVenueId = params.get("venueId");
  const preCourtId = params.get("courtId");

  const [step, setStep] = useState(1);
  const [venues, setVenues] = useState([]);
  const [courts, setCourts] = useState([]);
  const [venue, setVenue] = useState(null);
  const [court, setCourt] = useState(null);
  const [date, setDate] = useState(todayKey());

  const [slotStatus, setSlotStatus] = useState({
    available: new Set(),
    past: new Set(),
    booked: new Set(),
  });
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [vacation, setVacation] = useState(null);

  const [loadingVenues, setLoadingVenues] = useState(true);
  const [loadingCourts, setLoadingCourts] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [details, setDetails] = useState({
    name: "",
    phone: "",
    email: "",
    specialRequests: "",
    paymentMethod: "cash",
  });

  useEffect(() => {
    setDetails((d) => ({
      ...d,
      name: isManagerMode ? "" : user?.name || "",
      email: isManagerMode ? "" : user?.email || "",
      phone: isManagerMode ? "" : user?.phone || "",
    }));
  }, [user, isManagerMode]);

  // Step 1 — venues
  useEffect(() => {
    const load = async () => {
      try {
        const data = isManagerMode
          ? await managerAPI.venues()
          : await venueAPI.list({ limit: 60 });
        const list = Array.isArray(data) ? data : [];
        setVenues(list);

        if (preVenueId) {
          const found = list.find((v) => String(v._id) === String(preVenueId));
          if (found) {
            setVenue(found);
            setStep(preCourtId ? 3 : 2);
          }
        }
      } catch (error) {
        toast.error(error.message || "Could not load venues.");
      } finally {
        setLoadingVenues(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Step 2 — courts for the chosen venue
  useEffect(() => {
    if (!venue) return;
    let cancelled = false;

    const load = async () => {
      setLoadingCourts(true);
      try {
        const data = await courtAPI.byVenue(venue._id);
        if (cancelled) return;
        const list = Array.isArray(data) ? data : [];
        setCourts(list);

        if (preCourtId && !court) {
          const found = list.find((c) => String(c._id) === String(preCourtId));
          if (found) setCourt(found);
        }
      } catch (error) {
        if (!cancelled) toast.error(error.message || "Could not load courts.");
      } finally {
        if (!cancelled) setLoadingCourts(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venue]);

  // Step 3 — availability for the chosen court and date
  const loadSlots = useCallback(async () => {
    if (!venue || !court || !date) return;
    setLoadingSlots(true);
    setSelectedSlots([]);

    try {
      let vacationInfo = null;
      try {
        const res = await vacationAPI.check(venue._id, date);
        if (res?.isVacation) vacationInfo = res.vacation || { reason: "Closed" };
      } catch {
        // A failed vacation lookup shouldn't block booking.
      }
      setVacation(vacationInfo);

      if (vacationInfo) {
        setSlotStatus({
          available: new Set(),
          past: new Set(),
          booked: new Set(),
        });
        return;
      }

      const res = await courtAPI.bookedSlots(court._id, date);
      setSlotStatus(buildSlotStatus(res?.slots || [], date));
    } catch (error) {
      toast.error(error.message || "Could not check availability.");
      setSlotStatus(buildSlotStatus([], date));
    } finally {
      setLoadingSlots(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venue, court, date]);

  useEffect(() => {
    if (step === 3) loadSlots();
  }, [step, loadSlots]);

  const slotGroups = useMemo(
    () => groupConsecutiveSlots(selectedSlots),
    [selectedSlots],
  );
  const total = selectedSlots.length * (court?.pricePerSlot || 0);

  const toggleSlot = (slot) => {
    if (!slotStatus.available.has(slot)) return;
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const handleSubmit = async () => {
    if (!details.name.trim()) {
      toast.error("Enter a name for the booking.");
      return;
    }
    if (!details.phone.trim()) {
      toast.error("Enter a contact phone number.");
      return;
    }
    if (vacation) {
      toast.error("The venue is closed on this date.");
      return;
    }

    setSubmitting(true);
    try {
      // Each run of consecutive hours becomes one booking record.
      await Promise.all(
        slotGroups.map((group) =>
          bookingAPI.create({
            courtId: court._id,
            date,
            slots: group,
            totalPrice: group.length * court.pricePerSlot,
            paymentMethod: details.paymentMethod,
          }),
        ),
      );

      toast.success(
        `${slotGroups.length} booking${slotGroups.length === 1 ? "" : "s"} created for ${selectedSlots.length} hour(s).`,
      );
      navigate(isManagerMode ? "/manager/bookings" : "/bookings");
    } catch (error) {
      toast.error(error.message || "Could not create the booking.");
    } finally {
      setSubmitting(false);
    }
  };

  const goToStep = (target) => {
    if (target < step) setStep(target);
  };

  return (
    <div className="create-booking">
      <div className="page-head">
        <div>
          <h1>{isManagerMode ? "Create a booking" : "Book a slot"}</h1>
          <p>
            {isManagerMode
              ? "Reserve a court on behalf of a walk-in customer."
              : "Pick a venue, choose your hours and confirm."}
          </p>
        </div>
      </div>

      <ol className="wizard-steps">
        {STEPS.map((label, index) => {
          const number = index + 1;
          return (
            <li
              key={label}
              className={`wizard-step ${step >= number ? "done" : ""} ${step === number ? "current" : ""}`}
            >
              <button
                type="button"
                onClick={() => goToStep(number)}
                disabled={number >= step}
              >
                <span className="wizard-step-dot">
                  {step > number ? <FiCheck /> : number}
                </span>
                <span className="wizard-step-label">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* ---------- Step 1: venue ---------- */}
      {step === 1 && (
        <section>
          {loadingVenues ? (
            <Loader label="Loading venues..." />
          ) : venues.length ? (
            <div className="picker-list">
              {venues.map((v) => (
                <button
                  type="button"
                  key={v._id}
                  className="picker-row card"
                  onClick={() => {
                    setVenue(v);
                    setCourt(null);
                    setStep(2);
                  }}
                >
                  <span className="picker-media">
                    {v.images?.[0] ? (
                      <img src={getImageUrl(v.images[0])} alt="" />
                    ) : (
                      <span className="media-placeholder">
                        <FiImage size={18} />
                      </span>
                    )}
                  </span>
                  <span className="picker-body">
                    <strong>{v.name}</strong>
                    <span className="muted">
                      <FiMapPin size={12} />{" "}
                      {v.location?.address || v.address || "Location not set"}
                    </span>
                  </span>
                  {v.priceFrom > 0 && (
                    <span className="picker-price">
                      from {money(v.priceFrom)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              title={isManagerMode ? "No venues yet" : "No venues available"}
              description={
                isManagerMode
                  ? "Add a venue before creating bookings."
                  : "Check back once managers list their grounds."
              }
            />
          )}
        </section>
      )}

      {/* ---------- Step 2: court ---------- */}
      {step === 2 && (
        <section>
          <div className="wizard-context">
            <span>
              <strong>{venue?.name}</strong>
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setStep(1)}
            >
              Change venue
            </button>
          </div>

          {loadingCourts ? (
            <Loader label="Loading courts..." />
          ) : courts.length ? (
            <div className="picker-list">
              {courts.map((c) => (
                <button
                  type="button"
                  key={c._id}
                  className={`picker-row card ${court?._id === c._id ? "active" : ""}`}
                  onClick={() => {
                    setCourt(c);
                    setStep(3);
                  }}
                >
                  <span className="picker-media">
                    {c.images?.[0] ? (
                      <img src={getImageUrl(c.images[0])} alt="" />
                    ) : (
                      <span className="media-placeholder">
                        <FiImage size={18} />
                      </span>
                    )}
                  </span>
                  <span className="picker-body">
                    <strong>{c.name}</strong>
                    <span className="muted">{titleCase(c.sportType)}</span>
                  </span>
                  <span className="picker-price">
                    {money(c.pricePerSlot)}
                    <small>/hr</small>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No courts at this venue"
              description="The manager hasn't added bookable courts yet."
            />
          )}
        </section>
      )}

      {/* ---------- Step 3: date and slots ---------- */}
      {step === 3 && (
        <section className="stack">
          <div className="wizard-context">
            <span>
              <strong>{venue?.name}</strong> · {court?.name}
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setStep(2)}
            >
              Change court
            </button>
          </div>

          <div className="card card-pad">
            <div className="field" style={{ maxWidth: 260 }}>
              <label htmlFor="booking-date">Date</label>
              <input
                id="booking-date"
                type="date"
                min={todayKey()}
                value={date}
                onChange={(e) => setDate(e.target.value || todayKey())}
              />
            </div>
          </div>

          {vacation && (
            <div className="alert alert-warning">
              <FiUmbrella />
              <span>
                <strong>Venue closed on this date.</strong>{" "}
                {vacation.reason || "Vacation period"} — pick another day.
              </span>
            </div>
          )}

          <div className="card card-pad">
            <div className="slot-legend">
              <span>
                <i className="dot dot-free" /> Available
              </span>
              <span>
                <i className="dot dot-selected" /> Selected
              </span>
              <span>
                <i className="dot dot-past" /> Passed
              </span>
              <span>
                <i className="dot dot-booked" /> Booked
              </span>
            </div>

            <div className="alert alert-info slot-hint">
              <FiInfo />
              <span>
                Select consecutive hours to book them as one reservation.
              </span>
            </div>

            {loadingSlots ? (
              <Loader label="Checking availability..." inline />
            ) : (
              <div className="slot-grid">
                {ALL_TIME_SLOTS.map((slot) => {
                  const isBooked = slotStatus.booked.has(slot);
                  const isPast = slotStatus.past.has(slot);
                  const isSelected = selectedSlots.includes(slot);
                  const isFree = slotStatus.available.has(slot);

                  return (
                    <button
                      type="button"
                      key={slot}
                      className={`slot ${isSelected ? "selected" : ""} ${isBooked ? "booked" : ""} ${isPast ? "past" : ""}`}
                      onClick={() => toggleSlot(slot)}
                      disabled={!isFree}
                    >
                      <span className="slot-time">{slot}</span>
                      <span className="slot-note">
                        {isBooked
                          ? "Booked"
                          : isPast
                            ? "Passed"
                            : money(court?.pricePerSlot)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selectedSlots.length > 0 && (
            <div className="card card-pad slot-summary">
              <div>
                <strong>
                  {selectedSlots.length} hour
                  {selectedSlots.length === 1 ? "" : "s"} selected
                </strong>
                <p className="muted">
                  {slotGroups
                    .map(
                      (g) =>
                        `${formatSlotGroup(g)} (${g.length} hr${g.length > 1 ? "s" : ""})`,
                    )
                    .join(" · ")}
                </p>
              </div>
              <div className="slot-summary-right">
                <span className="slot-summary-total">{money(total)}</span>
                <button
                  type="button"
                  className="btn btn-role"
                  onClick={() => setStep(4)}
                >
                  Continue
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ---------- Step 4: confirm ---------- */}
      {step === 4 && (
        <section className="confirm-grid">
          <div className="stack">
            <div className="card card-pad">
              <h2 className="confirm-heading">
                {isManagerMode ? "Customer details" : "Your details"}
              </h2>
              <div className="form-grid form-grid-2">
                <div className="field">
                  <label htmlFor="cb-name">Full name *</label>
                  <input
                    id="cb-name"
                    value={details.name}
                    onChange={(e) =>
                      setDetails({ ...details, name: e.target.value })
                    }
                    placeholder="Name on the booking"
                  />
                </div>
                <div className="field">
                  <label htmlFor="cb-phone">Phone number *</label>
                  <input
                    id="cb-phone"
                    value={details.phone}
                    onChange={(e) =>
                      setDetails({ ...details, phone: e.target.value })
                    }
                    placeholder="03xx xxxxxxx"
                  />
                </div>
                <div className="field">
                  <label htmlFor="cb-email">Email</label>
                  <input
                    id="cb-email"
                    type="email"
                    value={details.email}
                    onChange={(e) =>
                      setDetails({ ...details, email: e.target.value })
                    }
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="field" style={{ marginTop: 16 }}>
                <label htmlFor="cb-notes">Special requests</label>
                <textarea
                  id="cb-notes"
                  value={details.specialRequests}
                  onChange={(e) =>
                    setDetails({ ...details, specialRequests: e.target.value })
                  }
                  placeholder="Anything the venue should know?"
                />
              </div>

              <div className="field" style={{ marginTop: 16 }}>
                <label>Payment method</label>
                <div className="chip-group">
                  {PAYMENT_METHODS.map((method) => (
                    <button
                      type="button"
                      key={method}
                      className={`chip ${details.paymentMethod === method ? "active" : ""}`}
                      onClick={() =>
                        setDetails({ ...details, paymentMethod: method })
                      }
                    >
                      {titleCase(method)}
                    </button>
                  ))}
                </div>
                <span className="field-hint">
                  The manager confirms the booking and may request payment proof
                  for wallet or bank transfers.
                </span>
              </div>
            </div>
          </div>

          <aside className="card card-pad confirm-summary">
            <h2 className="confirm-heading">Booking summary</h2>
            <dl className="info-list">
              <div className="info-row">
                <dt>Venue</dt>
                <dd>{venue?.name}</dd>
              </div>
              <div className="info-row">
                <dt>Court</dt>
                <dd>{court?.name}</dd>
              </div>
              <div className="info-row">
                <dt>Date</dt>
                <dd>{new Date(date).toDateString()}</dd>
              </div>
              <div className="info-row">
                <dt>Time</dt>
                <dd>
                  {slotGroups.map((g) => (
                    <div key={formatSlotGroup(g)}>{formatSlotGroup(g)}</div>
                  ))}
                </dd>
              </div>
              <div className="info-row">
                <dt>Hours</dt>
                <dd>{selectedSlots.length}</dd>
              </div>
              <div className="info-row">
                <dt>Rate</dt>
                <dd>{money(court?.pricePerSlot)}/hr</dd>
              </div>
            </dl>

            <div className="divider" />
            <div className="confirm-total">
              <span>Total</span>
              <strong>{money(total)}</strong>
            </div>

            {slotGroups.length > 1 && (
              <div className="alert alert-info" style={{ marginTop: 14 }}>
                <FiAlertTriangle />
                <span>
                  Your slots are not consecutive, so {slotGroups.length}{" "}
                  separate bookings will be created.
                </span>
              </div>
            )}

            <div className="form-actions" style={{ marginTop: 18 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setStep(3)}
              >
                <FiChevronLeft /> Back
              </button>
              <button
                type="button"
                className="btn btn-role"
                style={{ flex: 1 }}
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Creating..." : "Confirm booking"}
              </button>
            </div>
          </aside>
        </section>
      )}
    </div>
  );
};

export default CreateBooking;
