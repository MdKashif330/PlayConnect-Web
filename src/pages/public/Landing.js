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
import { courtAPI, eventAPI, venueAPI } from "../../services/api";
import { money, toDateKey, todayKey } from "../../utils/format";
import { ALL_TIME_SLOTS, buildSlotStatus } from "../../utils/slots";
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

const PREVIEW_SLOTS = 6;

/** First hour of the day worth previewing once today has run out. */
const MORNING = ALL_TIME_SLOTS.findIndex((slot) => slot.startsWith("06:00"));

const describeSlots = (slots, status) =>
  slots.slice(0, PREVIEW_SLOTS).map((slot) => ({
    slot,
    label: slot.split(" - ")[0],
    taken: status.booked.has(slot),
  }));

/**
 * Live availability for one real court. Late in the evening there are too few
 * hours left to fill the card, so it rolls over to tomorrow morning rather
 * than padding with hours that have already passed.
 */
const loadCourtPreview = async (court) => {
  const today = todayKey();
  const todayRes = await courtAPI.bookedSlots(court._id, today).catch(() => ({}));
  const todayStatus = buildSlotStatus(todayRes?.slots || [], today);
  const left = ALL_TIME_SLOTS.filter((slot) => !todayStatus.past.has(slot));

  if (left.length >= PREVIEW_SLOTS) {
    return { title: "Today's slots", slots: describeSlots(left, todayStatus) };
  }

  const tomorrow = toDateKey(new Date(Date.now() + 24 * 60 * 60 * 1000));
  const res = await courtAPI.bookedSlots(court._id, tomorrow).catch(() => ({}));
  const status = buildSlotStatus(res?.slots || [], tomorrow);
  return {
    title: "Tomorrow's slots",
    slots: describeSlots(ALL_TIME_SLOTS.slice(MORNING), status),
  };
};

const Landing = () => {
  const [venues, setVenues] = useState([]);
  const [allVenues, setAllVenues] = useState([]);
  const [events, setEvents] = useState([]);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [venueList, eventList] = await Promise.all([
          venueAPI.list({ limit: 60 }).catch(() => []),
          eventAPI.publicList().catch(() => []),
        ]);
        const all = Array.isArray(venueList) ? venueList : [];
        setAllVenues(all);
        setVenues(fullRows(all));
        setEvents(Array.isArray(eventList) ? eventList : []);
        return all;
      } finally {
        setLoading(false);
      }
    };

    // The hero card shows a real court's availability rather than a mock-up,
    // so it needs the venue's courts before it can render.
    const loadPreview = async (all) => {
      const venue = all.find((v) => v.courtCount > 0);
      if (!venue) return;
      try {
        const courts = await venueAPI.courts(venue._id);
        const court = Array.isArray(courts) ? courts[0] : null;
        if (!court) return;
        setPreview({ venue, court, ...(await loadCourtPreview(court)) });
      } catch {
        setPreview(null);
      }
    };

    load().then((all) => all && loadPreview(all));
  }, []);

  const courtCount = allVenues.reduce((sum, v) => sum + (v.courtCount || 0), 0);
  const prices = allVenues.map((v) => v.priceFrom).filter(Boolean);
  const cheapest = prices.length ? Math.min(...prices) : 0;

  // Every figure is counted from what the API returned; anything the platform
  // does not have yet is left out instead of shown as a zero.
  const stats = [
    { value: `${allVenues.length}`, label: "Venues to book" },
    { value: `${courtCount}`, label: "Courts listed" },
    ...(events.length
      ? [{ value: `${events.length}`, label: "Open events" }]
      : []),
    ...(cheapest ? [{ value: money(cheapest), label: "Cheapest hour" }] : []),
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

          <div className="landing-hero-art">
            <div className="landing-orb landing-orb-1" aria-hidden="true" />
            <div className="landing-orb landing-orb-2" aria-hidden="true" />
            {preview && (
              <Link
                to={`/venues/${preview.venue._id}`}
                className="landing-hero-card"
              >
                <div className="landing-hero-card-head">
                  <strong>{preview.title}</strong>
                  {preview.slots.some((s) => !s.taken) ? (
                    <span className="badge badge-success">Available</span>
                  ) : (
                    <span className="badge badge-danger">Fully booked</span>
                  )}
                </div>
                <div className="landing-slot-grid">
                  {preview.slots.map((s) => (
                    <span
                      key={s.slot}
                      className={`landing-slot ${s.taken ? "taken" : ""}`}
                    >
                      {s.label}
                    </span>
                  ))}
                </div>
                <div className="landing-hero-card-foot">
                  <span>
                    {preview.venue.name} · {preview.court.name}
                  </span>
                  <strong>{money(preview.court.pricePerSlot)}/hr</strong>
                </div>
              </Link>
            )}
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
              {events.slice(0, 3).map((event) => (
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
