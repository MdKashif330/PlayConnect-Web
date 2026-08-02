import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiActivity,
  FiArrowLeft,
  FiCalendar,
  FiImage,
  FiMapPin,
  FiMaximize,
  FiUser,
  FiX,
} from "react-icons/fi";
import { courtAPI, venueAPI } from "../../services/api";
import { useAdmin } from "../../contexts/AdminContext";
import { getImageUrl } from "../../config";
import { formatDate, money, titleCase } from "../../utils/format";
import Loader from "../../components/common/Loader";
import "./admin.css";
import "./VenueDetails.css";

const FACILITY_LABELS = {
  lights: "Floodlights",
  parking: "Parking",
  cafeteria: "Cafeteria",
  coaching: "Coaching available",
  sportsGoods: "Sports goods shop",
};

const SPORT_ICONS = {
  cricket: "🏏",
  football: "⚽",
  tennis: "🎾",
  badminton: "🏸",
  basketball: "🏀",
};

const PAYMENT_LABELS = {
  cash: "Cash",
  easypaisa: "EasyPaisa",
  jazzcash: "JazzCash",
  bank: "Bank transfer",
};

const ACCOUNT_LABELS = {
  bankName: "Bank",
  accountTitle: "Account title",
  accountNumber: "Account number",
  easypaisaNumber: "EasyPaisa number",
  jazzcashNumber: "JazzCash number",
};

function VenueDetails() {
  const { venueId } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useAdmin();

  const [venue, setVenue] = useState(null);
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [venueData, courtData] = await Promise.all([
        venueAPI.get(venueId),
        courtAPI.byVenue(venueId).catch(() => []),
      ]);
      setVenue(venueData);
      setCourts(Array.isArray(courtData) ? courtData : []);
    } catch (error) {
      addNotification(error.message || "Failed to load venue", "error");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venueId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loader full label="Loading venue..." />;

  if (!venue) {
    return (
      <div className="admin-page">
        <button className="btn btn-outline btn-sm" onClick={() => navigate(-1)}>
          <FiArrowLeft size={14} /> Back
        </button>
        <h1 style={{ marginTop: 16 }}>Venue not found</h1>
      </div>
    );
  }

  const facilities = Object.entries(FACILITY_LABELS).filter(
    ([key]) => venue.facilities?.[key],
  );

  return (
    <div className="admin-page">
      <button className="btn btn-outline btn-sm" onClick={() => navigate(-1)}>
        <FiArrowLeft size={14} /> Back
      </button>

      <h1 style={{ marginTop: 16 }}>{venue.name}</h1>
      <p className="admin-page-sub">
        {venue.address || venue.location?.address || "No address provided"}
      </p>

      <section className="vd-gallery">
        {venue.images?.length ? (
          venue.images.map((img, index) => (
            <button
              type="button"
              key={index}
              className="vd-shot"
              onClick={() => setLightbox(getImageUrl(img))}
            >
              <img src={getImageUrl(img)} alt={`${venue.name} ${index + 1}`} />
            </button>
          ))
        ) : (
          <div className="media-placeholder vd-shot-empty">
            <FiImage size={26} />
            <span>No images uploaded</span>
          </div>
        )}
      </section>

      <div className="vd-columns">
        <section className="card card-pad">
          <h3 className="vd-card-title">Venue information</h3>
          <div className="info-list">
            <div className="info-row">
              <span className="info-label">
                <FiUser size={13} /> Manager
              </span>
              <span className="info-value">
                {venue.manager?.name || "Unknown"}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">
                <FiCalendar size={13} /> Listed
              </span>
              <span className="info-value">{formatDate(venue.createdAt)}</span>
            </div>
            <div className="info-row">
              <span className="info-label">
                <FiMapPin size={13} /> Address
              </span>
              <span className="info-value">
                {venue.address ||
                  venue.location?.address ||
                  "No address provided"}
              </span>
            </div>
            {venue.location?.latitude != null &&
              venue.location?.longitude != null && (
                <div className="info-row">
                  <span className="info-label">Coordinates</span>
                  <span className="info-value">
                    {venue.location.latitude}, {venue.location.longitude}
                  </span>
                </div>
              )}
          </div>

          {venue.description && (
            <>
              <div className="divider" />
              <p className="vd-description">{venue.description}</p>
            </>
          )}
        </section>

        <section className="card card-pad">
          <h3 className="vd-card-title">Facilities</h3>
          {facilities.length === 0 ? (
            <p className="muted">No facilities listed for this venue.</p>
          ) : (
            <div className="chip-group">
              {facilities.map(([key, label]) => (
                <span className="chip" key={key}>
                  {label}
                </span>
              ))}
            </div>
          )}
        </section>
      </div>

      <h2 className="section-title vd-section">Courts ({courts.length})</h2>

      {courts.length === 0 ? (
        <div className="card card-pad">
          <p className="muted">No courts have been added to this venue yet.</p>
        </div>
      ) : (
        <div className="vd-courts">
          {courts.map((court) => (
            <article className="card card-pad vd-court" key={court._id}>
              <header className="vd-court-head">
                <h4>
                  <span aria-hidden="true">
                    {SPORT_ICONS[court.sportType?.toLowerCase()] || "🏅"}
                  </span>
                  {court.name}
                </h4>
                <span
                  className={`badge ${
                    court.isActive === false ? "badge-danger" : "badge-success"
                  }`}
                >
                  {court.isActive === false ? "Inactive" : "Active"}
                </span>
              </header>

              {court.images?.length > 0 && (
                <div className="vd-court-shots">
                  {court.images.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setLightbox(getImageUrl(img))}
                    >
                      <img src={getImageUrl(img)} alt={court.name} />
                    </button>
                  ))}
                </div>
              )}

              <div className="info-list">
                <div className="info-row">
                  <span className="info-label">
                    <FiActivity size={13} /> Sport
                  </span>
                  <span className="info-value">
                    {titleCase(court.sportType) || "Not specified"}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Price per hour</span>
                  <span className="info-value">
                    {money(court.pricePerSlot)}
                  </span>
                </div>
                {court.dimensions?.length && court.dimensions?.width && (
                  <div className="info-row">
                    <span className="info-label">
                      <FiMaximize size={13} /> Size
                    </span>
                    <span className="info-value">
                      {court.dimensions.length}m × {court.dimensions.width}m
                    </span>
                  </div>
                )}
                {court.paymentMethods?.length > 0 && (
                  <div className="info-row">
                    <span className="info-label">Payments</span>
                    <span className="info-value">
                      {court.paymentMethods
                        .map((m) => PAYMENT_LABELS[m] || m)
                        .join(", ")}
                    </span>
                  </div>
                )}
              </div>

              {court.accountDetails &&
                Object.keys(ACCOUNT_LABELS).some(
                  (key) => court.accountDetails[key],
                ) && (
                  <>
                    <div className="divider" />
                    <div className="info-list">
                      {Object.entries(ACCOUNT_LABELS)
                        .filter(([key]) => court.accountDetails[key])
                        .map(([key, label]) => (
                          <div className="info-row" key={key}>
                            <span className="info-label">{label}</span>
                            <span className="info-value">
                              {court.accountDetails[key]}
                            </span>
                          </div>
                        ))}
                    </div>
                  </>
                )}
            </article>
          ))}
        </div>
      )}

      {lightbox && (
        <div className="vd-lightbox" onClick={() => setLightbox(null)}>
          <button type="button" className="vd-lightbox-close">
            <FiX size={22} />
          </button>
          <img src={lightbox} alt="Full size" />
        </div>
      )}
    </div>
  );
}

export default VenueDetails;
