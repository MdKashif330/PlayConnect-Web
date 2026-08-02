import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiHeart,
  FiMapPin,
  FiPlus,
  FiZap,
} from "react-icons/fi";
import {
  bookingAPI,
  eventAPI,
  userAPI,
  venueAPI,
} from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import VenueCard from "../../components/cards/VenueCard";
import EventCard from "../../components/cards/EventCard";
import BookingCard from "../../components/cards/BookingCard";
import Loader from "../../components/common/Loader";
import { todayKey } from "../../utils/format";
import "./UserHome.css";

const UserHome = () => {
  const { user } = useAuth();

  const [venues, setVenues] = useState([]);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [venueList, eventList, bookingList, favorites] = await Promise.all([
        venueAPI.list({ limit: 8 }).catch(() => []),
        eventAPI.publicList({ limit: 3 }).catch(() => []),
        bookingAPI.myBookings().catch(() => []),
        userAPI.getFavorites().catch(() => []),
      ]);
      setVenues(Array.isArray(venueList) ? venueList : []);
      setEvents(Array.isArray(eventList) ? eventList : []);
      setBookings(Array.isArray(bookingList) ? bookingList : []);
      setFavoriteCount(Array.isArray(favorites) ? favorites.length : 0);
      setLoading(false);
    };
    load();
  }, []);

  const today = todayKey();
  const upcoming = bookings
    .filter((b) => (b.startDate || b.date) >= today)
    .filter((b) => !["CANCELLED", "REJECTED"].includes(b.status))
    .sort((a, b) => (a.date > b.date ? 1 : -1));

  const needsPayment = bookings.filter((b) =>
    ["AWAITING_PAYMENT", "PAYMENT_SUBMITTED"].includes(b.status),
  );
  const confirmed = bookings.filter((b) => b.status === "CONFIRMED").length;

  if (loading) return <Loader full label="Loading your dashboard..." />;

  const firstName = (user?.name || "Player").split(" ")[0];

  return (
    <div className="user-home">
      <section className="user-home-hero card">
        <div>
          <p className="user-home-greeting">Welcome back,</p>
          <h1>{firstName}</h1>
          <p className="muted">
            {upcoming.length
              ? `You have ${upcoming.length} upcoming booking${upcoming.length === 1 ? "" : "s"}.`
              : "No upcoming bookings yet — find a ground and lock in a slot."}
          </p>
        </div>
        <div className="user-home-hero-actions">
          <Link to="/book" className="btn btn-role btn-lg">
            <FiPlus /> New booking
          </Link>
          <Link to="/venues" className="btn btn-outline btn-lg">
            Browse venues
          </Link>
        </div>
      </section>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-icon">
            <FiCalendar />
          </span>
          <div>
            <div className="stat-value">{upcoming.length}</div>
            <div className="stat-label">Upcoming</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">
            <FiCheckCircle />
          </span>
          <div>
            <div className="stat-value">{confirmed}</div>
            <div className="stat-label">Confirmed</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">
            <FiClock />
          </span>
          <div>
            <div className="stat-value">{needsPayment.length}</div>
            <div className="stat-label">Awaiting payment</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">
            <FiHeart />
          </span>
          <div>
            <div className="stat-value">{favoriteCount}</div>
            <div className="stat-label">Saved venues</div>
          </div>
        </div>
      </div>

      {needsPayment.length > 0 && (
        <section className="user-home-section">
          <div className="alert alert-warning user-home-alert">
            <FiClock />
            <span>
              {needsPayment.length} booking
              {needsPayment.length === 1 ? " needs" : "s need"} your attention.{" "}
              <Link to="/bookings?tab=payment">Review them now →</Link>
            </span>
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="user-home-section">
          <div className="section-title">
            <h2>Next up</h2>
            <Link to="/bookings">
              All bookings <FiArrowRight size={12} />
            </Link>
          </div>
          <div className="stack">
            {upcoming.slice(0, 3).map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                actions={
                  <Link
                    to={`/bookings/${booking._id}`}
                    className="btn btn-outline btn-sm"
                  >
                    Details
                  </Link>
                }
              />
            ))}
          </div>
        </section>
      )}

      <section className="user-home-section">
        <div className="section-title">
          <h2>
            <FiMapPin size={16} /> Venues near you
          </h2>
          <Link to="/venues">
            See all <FiArrowRight size={12} />
          </Link>
        </div>
        {venues.length ? (
          <div className="grid grid-auto">
            {venues.slice(0, 4).map((venue) => (
              <VenueCard key={venue._id} venue={venue} />
            ))}
          </div>
        ) : (
          <p className="muted">No venues listed yet.</p>
        )}
      </section>

      {events.length > 0 && (
        <section className="user-home-section">
          <div className="section-title">
            <h2>
              <FiZap size={16} /> Events you can join
            </h2>
            <Link to="/events">
              See all <FiArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-auto">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default UserHome;
