import React, { useEffect, useState } from "react";
import { FiSearch, FiZap } from "react-icons/fi";
import { eventAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import EventCard from "../../components/cards/EventCard";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";

const EventList = () => {
  const { toast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    eventAPI
      .publicList({ limit: 60 })
      .then((data) => setEvents(Array.isArray(data) ? data : []))
      .catch((error) => toast.error(error.message || "Could not load events."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const term = search.trim().toLowerCase();
  const visible = term
    ? events.filter(
        (e) =>
          e.name?.toLowerCase().includes(term) ||
          e.venue?.name?.toLowerCase().includes(term),
      )
    : events;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Events &amp; tournaments</h1>
          <p>Open competitions and community games you can register for.</p>
        </div>
      </div>

      <div className="search-bar" style={{ marginBottom: 22 }}>
        <FiSearch />
        <input
          type="search"
          placeholder="Search events or venues"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Loader label="Loading events..." />
      ) : visible.length ? (
        <div className="grid grid-auto">
          {visible.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FiZap />}
          title="No events right now"
          description="Check back soon — venue managers post tournaments here as they open registration."
        />
      )}
    </div>
  );
};

export default EventList;
