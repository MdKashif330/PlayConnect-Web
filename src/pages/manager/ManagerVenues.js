import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiImage, FiMapPin, FiPlus } from "react-icons/fi";
import { managerAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { getImageUrl } from "../../config";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import "./ManagerVenues.css";

const ManagerVenues = () => {
  const { toast } = useToast();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    managerAPI
      .venues()
      .then((data) => setVenues(Array.isArray(data) ? data : []))
      .catch((error) => toast.error(error.message || "Could not load venues."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <Loader full label="Loading your venues..." />;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Venues</h1>
          <p>Your grounds, courts and pricing.</p>
        </div>
        <div className="page-head-actions">
          <Link to="/manager/venues/new" className="btn btn-role">
            <FiPlus /> Add venue
          </Link>
        </div>
      </div>

      {venues.length ? (
        <div className="grid grid-auto">
          {venues.map((venue) => (
            <Link
              to={`/manager/venues/${venue._id}`}
              className="mgr-venue card card-hover"
              key={venue._id}
            >
              <div className="mgr-venue-media">
                {venue.images?.[0] ? (
                  <img src={getImageUrl(venue.images[0])} alt="" className="thumb" />
                ) : (
                  <div className="media-placeholder mgr-venue-empty">
                    <FiImage size={24} />
                    <span>No photo</span>
                  </div>
                )}
                {!venue.isActive && (
                  <span className="badge badge-danger mgr-venue-flag">
                    Inactive
                  </span>
                )}
              </div>
              <div className="mgr-venue-body">
                <h3>{venue.name}</h3>
                <p className="muted">
                  <FiMapPin size={12} />{" "}
                  {venue.location?.address || venue.address || "No address set"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FiMapPin />}
          title="No venues yet"
          description="Add your first ground to start accepting bookings."
          action={
            <Link to="/manager/venues/new" className="btn btn-role">
              <FiPlus /> Add venue
            </Link>
          }
        />
      )}
    </div>
  );
};

export default ManagerVenues;
