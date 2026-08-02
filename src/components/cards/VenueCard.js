import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiImage, FiMapPin } from "react-icons/fi";
import { getImageUrl } from "../../config";
import { money } from "../../utils/format";
import "./VenueCard.css";

const VenueCard = ({ venue, to, favorite, onToggleFavorite }) => {
  // Uploads that went missing from the server should fall back to the
  // placeholder instead of leaving a broken image frame in the grid.
  const [imageFailed, setImageFailed] = useState(false);
  const source = venue.images?.[0] ? getImageUrl(venue.images[0]) : null;
  const image = imageFailed ? null : source;
  const address = venue.location?.address || venue.address;

  return (
    <div className="venue-card card card-hover">
      <Link to={to || `/venues/${venue._id}`} className="venue-card-media">
        {image ? (
          <img
            src={image}
            alt={venue.name}
            className="thumb"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="media-placeholder venue-card-placeholder">
            <FiImage size={26} />
            <span>No photo</span>
          </div>
        )}
        {venue.courtCount != null && (
          <span className="venue-card-courts">
            {venue.courtCount} court{venue.courtCount === 1 ? "" : "s"}
          </span>
        )}
      </Link>

      {onToggleFavorite && (
        <button
          type="button"
          className={`venue-card-fav ${favorite ? "active" : ""}`}
          onClick={() => onToggleFavorite(venue)}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
        >
          <FiHeart />
        </button>
      )}

      <div className="venue-card-body">
        <Link to={to || `/venues/${venue._id}`}>
          <h3>{venue.name}</h3>
        </Link>
        <p className="venue-card-address">
          <FiMapPin size={13} />
          <span>{address || "Location not specified"}</span>
        </p>
        <div className="venue-card-foot">
          {venue.priceFrom ? (
            <span className="venue-card-price">
              From {money(venue.priceFrom)}
              <small>/hour</small>
            </span>
          ) : (
            <span className="muted">Pricing on request</span>
          )}
          <Link className="btn btn-role btn-sm" to={to || `/venues/${venue._id}`}>
            View
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VenueCard;
