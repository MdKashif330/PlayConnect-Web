import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiImage, FiMapPin, FiSearch, FiUser } from "react-icons/fi";
import { useAdmin } from "../../contexts/AdminContext";
import { getImageUrl } from "../../config";
import { formatDate } from "../../utils/format";
import "./admin.css";
import "./Venues.css";

function Venues() {
  const { venues, loading } = useAdmin();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return venues;
    return venues.filter((v) =>
      [v.name, v.address, v.location?.address, v.manager?.name].some((value) =>
        value?.toLowerCase().includes(q),
      ),
    );
  }, [venues, search]);

  if (loading) {
    return <div className="admin-page">Loading venues...</div>;
  }

  return (
    <div className="admin-page">
      <h1>Venues</h1>
      <p className="admin-page-sub">
        Every venue listed on the platform, across all managers.
      </p>

      <div className="admin-toolbar">
        <div className="search-bar">
          <FiSearch />
          <input
            type="text"
            placeholder="Search by venue, address or manager"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="admin-count">
          {search
            ? `${filtered.length} of ${venues.length}`
            : `${venues.length} venues`}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-table-wrap">
          <div className="admin-empty">
            <p>
              {search
                ? `No venues match "${search}"`
                : "No venues have been listed yet."}
            </p>
            {search && (
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setSearch("")}
              >
                Clear search
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="admin-venue-grid">
          {filtered.map((venue) => {
            const cover = getImageUrl(venue.images?.[0]);
            return (
              <Link
                key={venue._id}
                to={`/admin/venues/${venue._id}`}
                className="admin-venue-card"
              >
                {cover ? (
                  <img src={cover} alt={venue.name} className="thumb" />
                ) : (
                  <div className="media-placeholder admin-venue-cover">
                    <FiImage size={22} />
                    <span>No image</span>
                  </div>
                )}
                <div className="admin-venue-body">
                  <h3>{venue.name}</h3>
                  <p>
                    <FiMapPin size={13} />
                    {venue.address ||
                      venue.location?.address ||
                      "No address provided"}
                  </p>
                  <p>
                    <FiUser size={13} />
                    {venue.manager?.name || "Unknown manager"}
                  </p>
                  <span className="admin-venue-date">
                    Listed {formatDate(venue.createdAt)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Venues;
