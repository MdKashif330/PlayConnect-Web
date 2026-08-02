import React, { useCallback, useEffect, useState } from "react";
import { FiMapPin, FiSearch, FiX } from "react-icons/fi";
import { userAPI, venueAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import VenueCard from "../../components/cards/VenueCard";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import "./VenueList.css";

const SPORTS = [
  "all",
  "football",
  "cricket",
  "badminton",
  "tennis",
  "basketball",
];

const RADIUS_OPTIONS = [5, 10, 20, 50];

const VenueList = () => {
  const { isUser } = useAuth();
  const { toast } = useToast();

  const [venues, setVenues] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sport, setSport] = useState("all");
  const [coords, setCoords] = useState(null);
  const [radius, setRadius] = useState(10);
  const [locating, setLocating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 60 };
      if (sport !== "all") params.sport = sport;
      if (coords) {
        params.lat = coords.latitude;
        params.lng = coords.longitude;
        params.radius = radius;
      }
      const data = await venueAPI.list(params);
      setVenues(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.message || "Could not load venues.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sport, coords, radius]);

  useEffect(() => {
    load();
  }, [load]);

  // The API only searches addresses, so match names here as well.
  const query = search.trim().toLowerCase();
  const visible = query
    ? venues.filter((v) =>
        [v.name, v.address, v.location?.address].some((value) =>
          value?.toLowerCase().includes(query),
        ),
      )
    : venues;

  useEffect(() => {
    if (!isUser) return;
    userAPI
      .getFavorites()
      .then((data) => setFavorites(Array.isArray(data) ? data : []))
      .catch(() => setFavorites([]));
  }, [isUser]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Your browser does not support location lookup.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setLocating(false);
        toast.success("Showing venues near you.");
      },
      () => {
        setLocating(false);
        toast.error("Could not read your location.");
      },
    );
  };

  const toggleFavorite = async (venue) => {
    const isFav = favorites.some((f) => f._id === venue._id);
    try {
      if (isFav) {
        await userAPI.removeFavorite(venue._id);
        setFavorites((prev) => prev.filter((f) => f._id !== venue._id));
      } else {
        await userAPI.addFavorite(venue._id);
        setFavorites((prev) => [...prev, venue]);
      }
    } catch (error) {
      toast.error(error.message || "Could not update favorites.");
    }
  };

  return (
    <div className="venue-list-page">
      <div className="page-head">
        <div>
          <h1>Venues</h1>
          <p>
            {loading
              ? "Searching..."
              : `${visible.length} venue${visible.length === 1 ? "" : "s"} available`}
          </p>
        </div>
      </div>

      <div className="venue-filters card card-pad">
        <div className="search-bar venue-search">
          <FiSearch />
          <input
            type="search"
            placeholder="Search by venue name or area"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="chip-group">
          {SPORTS.map((s) => (
            <button
              key={s}
              type="button"
              className={`chip ${sport === s ? "active" : ""}`}
              onClick={() => setSport(s)}
            >
              {s === "all" ? "All sports" : s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        <div className="venue-location-row">
          {coords ? (
            <>
              <span className="badge badge-role">
                <FiMapPin size={12} /> Within {radius} km of you
              </span>
              <select
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                aria-label="Search radius"
              >
                {RADIUS_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r} km
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setCoords(null)}
              >
                <FiX /> Clear
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={useMyLocation}
              disabled={locating}
            >
              <FiMapPin /> {locating ? "Locating..." : "Use my location"}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <Loader label="Loading venues..." />
      ) : visible.length ? (
        <div className="grid grid-auto">
          {visible.map((venue) => (
            <VenueCard
              key={venue._id}
              venue={venue}
              favorite={favorites.some((f) => f._id === venue._id)}
              onToggleFavorite={isUser ? toggleFavorite : undefined}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FiMapPin />}
          title="No venues match your filters"
          description="Try a different sport, widen the search radius or clear the search box."
        />
      )}
    </div>
  );
};

export default VenueList;
