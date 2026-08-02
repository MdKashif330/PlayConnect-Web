import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiCalendar,
  FiClock,
  FiCreditCard,
  FiSearch,
  FiShield,
  FiTarget,
  FiUmbrella,
  FiUsers,
  FiZap,
} from "react-icons/fi";
import { eventAPI, venueAPI } from "../../services/api";
import VenueCard from "../../components/cards/VenueCard";
import EventCard from "../../components/cards/EventCard";
import Loader from "../../components/common/Loader";
import "./Landing.css";

const STEPS = [
  {
    icon: <FiSearch />,
    title: "Discover",
    text: "Search grounds by sport or area and compare live hourly pricing in your city.",
  },
  {
    icon: <FiClock />,
    title: "Book",
    text: "Pick your court, choose a time slot and confirm your booking in seconds.",
  },
  {
    icon: <FiTarget />,
    title: "Play",
    text: "Show up, enjoy the game and build your sports community on PlayConnect.",
  },
];

const PLAYER_FEATURES = [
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

/** Trim the featured grid to whole rows of three so it never ends ragged. */
const fullRows = (list) => {
  const rows = Math.min(2, Math.floor(list.length / 3));
  return rows ? list.slice(0, rows * 3) : list;
};

const Landing = () => {
  const [venues, setVenues] = useState([]);
  const [venueCount, setVenueCount] = useState(0);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [venueList, eventList] = await Promise.all([
          venueAPI.list({ limit: 60 }).catch(() => []),
          eventAPI.publicList({ limit: 3 }).catch(() => []),
        ]);
        const all = Array.isArray(venueList) ? venueList : [];
        setVenueCount(all.length);
        setVenues(fullRows(all));
        setEvents(Array.isArray(eventList) ? eventList.slice(0, 3) : []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = [
    { value: venueCount ? `${venueCount}` : "—", label: "Venues to book" },
    { value: "5+", label: "Sports covered" },
    { value: "4", label: "Ways to pay" },
    { value: "24/7", label: "Slots available" },
  ];

  return (
    <div className="landing">
      {/* ---------- Hero ---------- */}
      <section className="landing-hero">
        <div className="container landing-hero-inner">
          <div className="landing-hero-copy">
            <span className="landing-pill">Sports venue booking, simplified</span>
            <h1>
              Find a ground. Book your slot.
              <span> Play today.</span>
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
                Create free account
              </Link>
            </div>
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

        <div className="container">
          <dl className="landing-stats">
            {stats.map((s) => (
              <div className="landing-stat" key={s.label}>
                <dt>{s.value}</dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="landing-band">
        <div className="container">
          <div className="landing-head">
            <span className="landing-eyebrow">Simple &amp; fast</span>
            <h2>
              Book your venues / courts in
              <span> 3 easy steps</span>
            </h2>
            <p>
              No phone calls, no hassle — discover venues, pick your slot, and
              hit the field.
            </p>
          </div>

          <ol className="landing-steps">
            {STEPS.map((step, i) => (
              <li className="landing-step" key={step.title}>
                <span className="landing-step-num">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="landing-step-icon">{step.icon}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Popular venues ---------- */}
      <section className="landing-band landing-band-alt">
        <div className="container">
          <div className="landing-head landing-head-row">
            <div>
              <span className="landing-eyebrow">Near you</span>
              <h2>Popular venues</h2>
            </div>
            <Link to="/venues" className="btn btn-outline">
              See all venues <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <Loader label="Loading venues..." />
          ) : venues.length ? (
            <div className="grid landing-grid-3">
              {venues.map((venue) => (
                <VenueCard key={venue._id} venue={venue} />
              ))}
            </div>
          ) : (
            <p className="muted">No venues have been listed yet.</p>
          )}
        </div>
      </section>

      {/* ---------- Events ---------- */}
      {events.length > 0 && (
        <section className="landing-band">
          <div className="container">
            <div className="landing-head landing-head-row">
              <div>
                <span className="landing-eyebrow">Compete</span>
                <h2>Upcoming events</h2>
              </div>
              <Link to="/events" className="btn btn-outline">
                All events <FiArrowRight />
              </Link>
            </div>
            <div className="grid landing-grid-3">
              {events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Two audiences ---------- */}
      <section className="landing-band landing-band-alt">
        <div className="container">
          <div className="landing-head">
            <span className="landing-eyebrow">One platform</span>
            <h2>
              Built for players
              <span> and venue managers</span>
            </h2>
            <p>
              Whether you are looking for a game this evening or running a
              facility full time, everything happens in one place.
            </p>
          </div>

          <div className="landing-panels">
            <div className="landing-panel card">
              <span className="landing-panel-tag">For players</span>
              <h3>Get on the field faster</h3>
              <ul>
                {PLAYER_FEATURES.map((f) => (
                  <li key={f.title}>
                    <span>{f.icon}</span>
                    <div>
                      <strong>{f.title}</strong>
                      <p>{f.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link to="/venues" className="btn btn-role btn-block">
                Find a ground
              </Link>
            </div>

            <div className="landing-panel card">
              <span className="landing-panel-tag">For venue managers</span>
              <h3>Run your facility end to end</h3>
              <ul>
                {MANAGER_FEATURES.map((f) => (
                  <li key={f.title}>
                    <span>{f.icon}</span>
                    <div>
                      <strong>{f.title}</strong>
                      <p>{f.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link to="/register" className="btn btn-outline btn-block">
                List your venue
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Closing CTA ---------- */}
      <section className="landing-cta">
        <div className="container">
          <div className="landing-cta-inner">
            <div>
              <h2>Ready to play this weekend?</h2>
              <p>
                Create an account in under a minute and book your first slot
                today.
              </p>
            </div>
            <div className="landing-cta-actions">
              <Link to="/register" className="btn btn-role btn-lg">
                Get started <FiArrowRight />
              </Link>
              <Link to="/venues" className="btn btn-outline btn-lg">
                Explore venues
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
