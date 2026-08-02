import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiCalendar,
  FiCreditCard,
  FiSearch,
  FiShield,
  FiUmbrella,
  FiUsers,
  FiZap,
} from "react-icons/fi";
import { eventAPI, venueAPI } from "../../services/api";
import VenueCard from "../../components/cards/VenueCard";
import EventCard from "../../components/cards/EventCard";
import Loader from "../../components/common/Loader";
import "./Landing.css";

const PLAYER_FEATURES = [
  {
    icon: <FiSearch />,
    title: "Discover grounds",
    text: "Search by sport or city and see live pricing for every court.",
  },
  {
    icon: <FiCalendar />,
    title: "Book by the hour",
    text: "Pick consecutive slots and they are merged into one reservation.",
  },
  {
    icon: <FiCreditCard />,
    title: "Flexible payments",
    text: "EasyPaisa, JazzCash, bank transfer or cash at the venue.",
  },
  {
    icon: <FiZap />,
    title: "Join events",
    text: "Register for tournaments and community games near you.",
  },
];

const MANAGER_FEATURES = [
  {
    icon: <FiUsers />,
    title: "Run your booking pipeline",
    text: "Request payment, verify proofs and confirm reservations in one screen.",
  },
  {
    icon: <FiUmbrella />,
    title: "Block off vacations",
    text: "Close dates for maintenance or holidays and slots disappear instantly.",
  },
  {
    icon: <FiShield />,
    title: "Handle refunds",
    text: "Review cancellation requests with the payer's account details attached.",
  },
];

const Landing = () => {
  const [venues, setVenues] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [venueList, eventList] = await Promise.all([
          venueAPI.list({ limit: 6 }).catch(() => []),
          eventAPI.publicList({ limit: 3 }).catch(() => []),
        ]);
        setVenues(Array.isArray(venueList) ? venueList.slice(0, 6) : []);
        setEvents(Array.isArray(eventList) ? eventList.slice(0, 3) : []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="landing">
      <section className="landing-hero">
        <div className="container landing-hero-inner">
          <div className="landing-hero-copy">
            <span className="landing-pill">Sports venue booking, simplified</span>
            <h1>
              Find a ground. Book your slot. <br />
              <span>Play today.</span>
            </h1>
            <p>
              PlayConnect connects players with football grounds, cricket nets,
              badminton halls and tennis courts across the city — with real-time
              availability and instant confirmation.
            </p>
            <div className="landing-hero-actions">
              <Link to="/venues" className="btn btn-role btn-lg">
                Browse venues <FiArrowRight />
              </Link>
              <Link to="/register" className="btn btn-outline btn-lg">
                Create an account
              </Link>
            </div>
            <p className="landing-hero-note">
              Managing a venue? Sign up as a venue manager and start taking
              bookings the same day.
            </p>
          </div>

          <div className="landing-hero-art" aria-hidden="true">
            <div className="landing-orb landing-orb-1" />
            <div className="landing-orb landing-orb-2" />
            <div className="landing-hero-card">
              <div className="landing-hero-card-head">
                <strong>Today&apos;s slots</strong>
                <span className="badge badge-success">Available</span>
              </div>
              <div className="landing-slot-grid">
                {["06:00", "07:00", "08:00", "17:00", "18:00", "19:00"].map(
                  (time, i) => (
                    <span
                      key={time}
                      className={`landing-slot ${i === 4 ? "taken" : ""}`}
                    >
                      {time}
                    </span>
                  ),
                )}
              </div>
              <div className="landing-hero-card-foot">
                <span>Greenfield Arena · Court A</span>
                <strong>PKR 2,000/hr</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container landing-section">
        <div className="section-title">
          <h2>Built for players</h2>
        </div>
        <div className="grid grid-auto">
          {PLAYER_FEATURES.map((f) => (
            <div className="landing-feature card card-pad" key={f.title}>
              <span className="landing-feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container landing-section">
        <div className="section-title">
          <h2>Popular venues</h2>
          <Link to="/venues">See all venues →</Link>
        </div>
        {loading ? (
          <Loader label="Loading venues..." />
        ) : venues.length ? (
          <div className="grid grid-auto">
            {venues.map((venue) => (
              <VenueCard key={venue._id} venue={venue} />
            ))}
          </div>
        ) : (
          <p className="muted">No venues have been listed yet.</p>
        )}
      </section>

      {events.length > 0 && (
        <section className="container landing-section">
          <div className="section-title">
            <h2>Upcoming events</h2>
            <Link to="/events">All events →</Link>
          </div>
          <div className="grid grid-auto">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        </section>
      )}

      <section className="container landing-section">
        <div className="landing-manager card">
          <div className="landing-manager-copy">
            <span className="landing-pill">For venue managers</span>
            <h2>Everything you need to run a sports facility</h2>
            <p>
              List your grounds, define courts and hourly pricing, then manage
              every reservation from request to payment verification.
            </p>
            <Link to="/register" className="btn btn-role">
              List your venue
            </Link>
          </div>
          <div className="landing-manager-features">
            {MANAGER_FEATURES.map((f) => (
              <div className="landing-manager-feature" key={f.title}>
                <span>{f.icon}</span>
                <div>
                  <strong>{f.title}</strong>
                  <p>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
