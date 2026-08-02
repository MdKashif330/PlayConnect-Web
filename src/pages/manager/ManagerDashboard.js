import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiCalendar,
  FiClock,
  FiDollarSign,
  FiMapPin,
  FiPlus,
  FiRotateCcw,
  FiTrendingUp,
  FiUmbrella,
} from "react-icons/fi";
import {
  managerAPI,
  managerBookingAPI,
  refundAPI,
  vacationAPI,
} from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { formatDate, money, todayKey } from "../../utils/format";
import BookingCard from "../../components/cards/BookingCard";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import StatusBadge from "../../components/common/StatusBadge";
import "./ManagerDashboard.css";

/** Statuses that mean the slot is no longer being played. */
const CALLED_OFF = ["CANCELLED", "REJECTED"];

const TodayRow = ({ booking, calledOff }) => (
  <div className={`manager-today-row ${calledOff ? "called-off" : ""}`}>
    <span className="manager-today-time">{booking.displaySlot}</span>
    <div>
      <strong>{booking.court?.name}</strong>
      <p className="muted">{booking.user?.name || "Customer"}</p>
    </div>
    <StatusBadge status={booking.status} />
  </div>
);

const ManagerDashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState({ today: 0, week: 0 });
  const [pending, setPending] = useState([]);
  const [submitted, setSubmitted] = useState([]);
  const [todayBookings, setTodayBookings] = useState([]);
  const [venues, setVenues] = useState([]);
  const [vacations, setVacations] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const today = todayKey();
      const [
        statData,
        pendingData,
        submittedData,
        dayData,
        venueData,
        vacationData,
        refundData,
      ] = await Promise.all([
        managerBookingAPI.stats().catch(() => ({ today: 0, week: 0 })),
        managerBookingAPI.byStatus("PENDING").catch(() => []),
        managerBookingAPI.byStatus("PAYMENT_SUBMITTED").catch(() => []),
        managerBookingAPI.byDate(today).catch(() => []),
        managerAPI.venues().catch(() => []),
        vacationAPI.list().catch(() => []),
        refundAPI.managerList().catch(() => ({ refunds: [] })),
      ]);

      setStats(statData || { today: 0, week: 0 });
      setPending(Array.isArray(pendingData) ? pendingData : []);
      setSubmitted(Array.isArray(submittedData) ? submittedData : []);
      setTodayBookings(Array.isArray(dayData) ? dayData : []);
      setVenues(Array.isArray(venueData) ? venueData : []);
      setVacations(Array.isArray(vacationData) ? vacationData : []);
      setRefunds(
        (refundData?.refunds || []).filter((r) => r.status === "PENDING"),
      );
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <Loader full label="Loading your dashboard..." />;

  const revenueToday = todayBookings
    .filter((b) => b.status === "CONFIRMED")
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  // The API returns every booking for the date, cancellations included, so
  // split them out rather than letting them inflate today's schedule.
  const todayOn = todayBookings.filter((b) => !CALLED_OFF.includes(b.status));
  const todayOff = todayBookings.filter((b) => CALLED_OFF.includes(b.status));

  const upcomingVacations = vacations
    .filter((v) => new Date(v.endDate) >= new Date())
    .slice(0, 3);

  return (
    <div className="manager-dashboard">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome back, {(user?.name || "Manager").split(" ")[0]} — here&apos;s
            what needs your attention.
          </p>
        </div>
        <div className="page-head-actions">
          <Link to="/manager/create-booking" className="btn btn-outline">
            <FiPlus /> Manual booking
          </Link>
          <Link to="/manager/venues/new" className="btn btn-role">
            <FiPlus /> Add venue
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-icon">
            <FiCalendar />
          </span>
          <div>
            <div className="stat-value">{stats.today || 0}</div>
            <div className="stat-label">Confirmed today</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">
            <FiTrendingUp />
          </span>
          <div>
            <div className="stat-value">{stats.week || 0}</div>
            <div className="stat-label">Confirmed this week</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">
            <FiClock />
          </span>
          <div>
            <div className="stat-value">{pending.length}</div>
            <div className="stat-label">Awaiting your review</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">
            <FiDollarSign />
          </span>
          <div>
            <div className="stat-value">{money(revenueToday)}</div>
            <div className="stat-label">Revenue today</div>
          </div>
        </div>
      </div>

      {(submitted.length > 0 || refunds.length > 0) && (
        <div className="manager-alerts">
          {submitted.length > 0 && (
            <div className="alert alert-info">
              <FiDollarSign />
              <span>
                {submitted.length} payment
                {submitted.length === 1 ? "" : "s"} waiting for verification.{" "}
                <Link to="/manager/bookings?tab=PAYMENT_SUBMITTED">
                  Review now →
                </Link>
              </span>
            </div>
          )}
          {refunds.length > 0 && (
            <div className="alert alert-warning">
              <FiRotateCcw />
              <span>
                {refunds.length} refund request
                {refunds.length === 1 ? "" : "s"} pending.{" "}
                <Link to="/manager/refunds">Open refunds →</Link>
              </span>
            </div>
          )}
        </div>
      )}

      <div className="manager-dashboard-grid">
        <section>
          <div className="section-title">
            <h2>Requests to review</h2>
            <Link to="/manager/bookings">
              All bookings <FiArrowRight size={12} />
            </Link>
          </div>

          {pending.length ? (
            <div className="stack">
              {pending.slice(0, 4).map((booking) => (
                <BookingCard
                  key={booking._id}
                  booking={booking}
                  showCustomer
                  actions={
                    <Link
                      to="/manager/bookings"
                      className="btn btn-role btn-sm"
                    >
                      Review
                    </Link>
                  }
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Nothing pending"
              description="New booking requests will appear here as soon as players submit them."
            />
          )}
        </section>

        <aside className="stack">
          <section className="card card-pad">
            <div className="section-title">
              <h2>Today</h2>
              <span className="muted">{formatDate(new Date())}</span>
            </div>
            {todayBookings.length ? (
              <>
                <p className="manager-today-summary">
                  <strong>{todayOn.length}</strong> booking
                  {todayOn.length === 1 ? "" : "s"} on
                  {todayOff.length > 0 && (
                    <span className="manager-today-off-count">
                      {" "}
                      · {todayOff.length} cancelled
                    </span>
                  )}
                </p>
                <div className="manager-today-list">
                  {todayOn.slice(0, 6).map((b) => (
                    <TodayRow key={b._id} booking={b} />
                  ))}
                  {todayOff.slice(0, 3).map((b) => (
                    <TodayRow key={b._id} booking={b} calledOff />
                  ))}
                </div>
              </>
            ) : (
              <p className="muted">No bookings scheduled for today.</p>
            )}
          </section>

          <section className="card card-pad">
            <div className="section-title">
              <h2>Your venues</h2>
              <Link to="/manager/venues">Manage</Link>
            </div>
            {venues.length ? (
              <div className="manager-venue-list">
                {venues.slice(0, 4).map((venue) => (
                  <Link
                    to={`/manager/venues/${venue._id}`}
                    className="manager-venue-row"
                    key={venue._id}
                  >
                    <FiMapPin />
                    <div>
                      <strong>{venue.name}</strong>
                      <p className="muted">
                        {venue.location?.address || venue.address || "No address"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="muted">
                No venues yet.{" "}
                <Link to="/manager/venues/new" className="link-role">
                  Add your first one.
                </Link>
              </p>
            )}
          </section>

          {upcomingVacations.length > 0 && (
            <section className="card card-pad">
              <div className="section-title">
                <h2>Upcoming closures</h2>
                <Link to="/manager/vacations">Manage</Link>
              </div>
              <div className="manager-vacation-list">
                {upcomingVacations.map((v) => (
                  <div className="manager-vacation-row" key={v._id}>
                    <FiUmbrella />
                    <div>
                      <strong>{v.venue?.name || "Venue"}</strong>
                      <p className="muted">
                        {formatDate(v.startDate)} → {formatDate(v.endDate)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};

export default ManagerDashboard;
