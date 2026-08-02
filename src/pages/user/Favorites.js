import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiHeart } from "react-icons/fi";
import { userAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import VenueCard from "../../components/cards/VenueCard";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";

const Favorites = () => {
  const { toast } = useToast();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI
      .getFavorites()
      .then((data) => setVenues(Array.isArray(data) ? data : []))
      .catch((error) =>
        toast.error(error.message || "Could not load your favorites."),
      )
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = async (venue) => {
    try {
      await userAPI.removeFavorite(venue._id);
      setVenues((prev) => prev.filter((v) => v._id !== venue._id));
      toast.info("Removed from favorites.");
    } catch (error) {
      toast.error(error.message || "Could not update favorites.");
    }
  };

  if (loading) return <Loader full label="Loading favorites..." />;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Favorites</h1>
          <p>Venues you saved for quick booking.</p>
        </div>
      </div>

      {venues.length ? (
        <div className="grid grid-auto">
          {venues.map((venue) => (
            <VenueCard
              key={venue._id}
              venue={venue}
              favorite
              onToggleFavorite={remove}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FiHeart />}
          title="No saved venues yet"
          description="Tap the heart on any venue to keep it here for later."
          action={
            <Link to="/venues" className="btn btn-role">
              Browse venues
            </Link>
          }
        />
      )}
    </div>
  );
};

export default Favorites;
