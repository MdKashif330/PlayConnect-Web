import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiCheck,
  FiCoffee,
  FiHeart,
  FiImage,
  FiMapPin,
  FiShoppingBag,
  FiSun,
  FiTruck,
  FiUsers,
} from "react-icons/fi";
import { userAPI, venueAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { getImageUrl } from "../../config";
import { money, titleCase } from "../../utils/format";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import "./VenueDetail.css";

const FACILITY_META = {
  lights: { label: "Floodlights", icon: <FiSun /> },
  parking: { label: "Parking", icon: <FiTruck /> },
  cafeteria: { label: "Cafeteria", icon: <FiCoffee /> },
  coaching: { label: "Coaching", icon: <FiUsers /> },
  sportsGoods: { label: "Sports goods", icon: <FiShoppingBag /> },
};

const VenueDetail = () => {
  const { venueId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isUser } = useAuth();
  const { toast } = useToast();

  const [venue, setVenue] = useState(null);
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await venueAPI.get(venueId);
        setVenue(data);
        setCourts(data.courts || (await venueAPI.courts(venueId)));
      } catch (error) {
        toast.error(error.message || "Could not load this venue.");
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venueId]);

  useEffect(() => {
    if (!isUser) return;
    userAPI
      .getFavorites()
      .then((list) =>
        setFavorite((list || []).some((f) => String(f._id) === String(venueId))),
      )
      .catch(() => {});
  }, [isUser, venueId]);

  const toggleFavorite = async () => {
    try {
      if (favorite) {
        await userAPI.removeFavorite(venueId);
        setFavorite(false);
        toast.info("Removed from favorites.");
      } else {
        await userAPI.addFavorite(venueId);
        setFavorite(true);
        toast.success("Saved to favorites.");
      }
    } catch (error) {
      toast.error(error.message || "Could not update favorites.");
    }
  };

  const bookCourt = (court) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/venues/${venueId}` } });
      return;
    }
    navigate(`/book?venueId=${venueId}&courtId=${court._id}`);
  };

  if (loading) return <Loader full label="Loading venue..." />;
  if (!venue)
    return (
      <EmptyState
        title="Venue not found"
        description="This venue may have been removed by its manager."
        action={
          <Link to="/venues" className="btn btn-role">
            Back to venues
          </Link>
        }
      />
    );

  const images = venue.images || [];
  const facilities = Object.entries(venue.facilities || {}).filter(
    ([key, on]) => on && FACILITY_META[key],
  );
  const address = venue.location?.address || venue.address;

  return (
    <div className="venue-detail">
      <button
        type="button"
        className="btn btn-ghost btn-sm venue-detail-back"
        onClick={() => navigate(-1)}
      >
        <FiArrowLeft /> Back
      </button>

      <div className="venue-detail-gallery">
        <div className="venue-detail-main">
          {images.length ? (
            <img
              src={getImageUrl(images[activeImage])}
              alt={venue.name}
              className="thumb"
            />
          ) : (
            <div className="media-placeholder venue-detail-empty">
              <FiImage size={34} />
              <span>No photos yet</span>
            </div>
          )}
        </div>
        {images.length > 1 && (
          <div className="venue-detail-thumbs">
            {images.map((img, i) => (
              <button
                type="button"
                key={img}
                className={i === activeImage ? "active" : ""}
                onClick={() => setActiveImage(i)}
              >
                <img src={getImageUrl(img)} alt={`View ${i + 1}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="venue-detail-grid">
        <div className="stack">
          <section className="card card-pad">
            <div className="row-between wrap">
              <div>
                <h1 className="venue-detail-name">{venue.name}</h1>
                <p className="venue-detail-address">
                  <FiMapPin size={14} />
                  {address || "Location not specified"}
                </p>
              </div>
              {isUser && (
                <button
                  type="button"
                  className={`btn btn-outline btn-sm ${favorite ? "fav-on" : ""}`}
                  onClick={toggleFavorite}
                >
                  <FiHeart /> {favorite ? "Saved" : "Save"}
                </button>
              )}
            </div>

            {venue.description && (
              <>
                <div className="divider" />
                <p className="venue-detail-desc">{venue.description}</p>
              </>
            )}

            {facilities.length > 0 && (
              <>
                <div className="divider" />
                <h3 className="venue-detail-subhead">Facilities</h3>
                <div className="venue-facilities">
                  {facilities.map(([key]) => (
                    <span key={key} className="venue-facility">
                      {FACILITY_META[key].icon}
                      {FACILITY_META[key].label}
                    </span>
                  ))}
                </div>
              </>
            )}
          </section>

          <section>
            <h2 className="section-title">
              Courts{" "}
              <span className="muted">
                {courts.length} available
              </span>
            </h2>

            {courts.length ? (
              <div className="stack">
                {courts.map((court) => (
                  <div className="court-row card" key={court._id}>
                    <div className="court-row-media">
                      {court.images?.[0] ? (
                        <img
                          src={getImageUrl(court.images[0])}
                          alt={court.name}
                          className="thumb"
                        />
                      ) : (
                        <div className="media-placeholder court-row-empty">
                          <FiImage size={20} />
                        </div>
                      )}
                    </div>

                    <div className="court-row-body">
                      <h3>{court.name}</h3>
                      <p className="muted">
                        {titleCase(court.sportType)}
                        {court.dimensions?.length
                          ? ` · ${court.dimensions.length}×${court.dimensions.width} ft`
                          : ""}
                      </p>
                      <div className="court-row-methods">
                        {(court.paymentMethods || ["cash"]).map((m) => (
                          <span key={m} className="badge badge-neutral">
                            {titleCase(m)}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="court-row-action">
                      <span className="court-row-price">
                        {money(court.pricePerSlot)}
                        <small>/hour</small>
                      </span>
                      <button
                        type="button"
                        className="btn btn-role btn-sm"
                        onClick={() => bookCourt(court)}
                      >
                        Book slot
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No courts listed"
                description="The manager hasn't added any bookable courts to this venue yet."
              />
            )}
          </section>
        </div>

        <aside className="venue-detail-aside">
          <div className="card card-pad stack">
            <h3 className="venue-detail-subhead">Ready to play?</h3>
            <p className="muted">
              Pick a court, choose your hours and confirm. Consecutive slots are
              combined into a single booking.
            </p>
            {isAuthenticated ? (
              <Link
                to={`/book?venueId=${venueId}`}
                className="btn btn-role btn-block"
              >
                Start booking
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  state={{ from: `/venues/${venueId}` }}
                  className="btn btn-role btn-block"
                >
                  Log in to book
                </Link>
                <Link to="/register" className="btn btn-outline btn-block">
                  Create an account
                </Link>
              </>
            )}

            <div className="divider" />
            <ul className="venue-detail-points">
              <li>
                <FiCheck /> Instant availability check
              </li>
              <li>
                <FiCheck /> Cancel while still pending
              </li>
              <li>
                <FiCheck /> Cash or mobile wallet payment
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default VenueDetail;
