import React from "react";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ToastProvider } from "./contexts/ToastContext";
import { AdminProvider } from "./contexts/AdminContext";

import ToastHost from "./components/common/ToastHost";
import Loader from "./components/common/Loader";

import PublicLayout from "./layouts/PublicLayout";
import PublicPage from "./layouts/PublicPage";
import PortalLayout from "./layouts/PortalLayout";
import AdminLayout from "./layouts/AdminLayout";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyOtp from "./pages/auth/VerifyOtp";

import Landing from "./pages/public/Landing";
import VenueList from "./pages/venues/VenueList";
import VenueDetail from "./pages/venues/VenueDetail";
import EventList from "./pages/events/EventList";
import EventDetail from "./pages/events/EventDetail";

import UserHome from "./pages/user/UserHome";
import UserBookings from "./pages/user/UserBookings";
import BookingDetail from "./pages/user/BookingDetail";
import PaymentSubmission from "./pages/user/PaymentSubmission";
import Favorites from "./pages/user/Favorites";
import Refunds from "./pages/user/Refunds";
import Assistant from "./pages/user/Assistant";
import CreateBooking from "./pages/booking/CreateBooking";

import ManagerDashboard from "./pages/manager/ManagerDashboard";
import ManagerBookings from "./pages/manager/ManagerBookings";
import PaymentVerification from "./pages/manager/PaymentVerification";
import ManagerVenues from "./pages/manager/ManagerVenues";
import ManagerVenueDetail from "./pages/manager/ManagerVenueDetail";
import VenueForm from "./pages/manager/VenueForm";
import CourtForm from "./pages/manager/CourtForm";
import CourtBookings from "./pages/manager/CourtBookings";
import Vacations from "./pages/manager/Vacations";
import ManagerEvents from "./pages/manager/ManagerEvents";
import ManagerEventDetail from "./pages/manager/ManagerEventDetail";
import EventForm from "./pages/manager/EventForm";
import ManagerRefunds from "./pages/manager/ManagerRefunds";

import Profile from "./pages/shared/Profile";
import EditProfile from "./pages/shared/EditProfile";
import ChangePassword from "./pages/shared/ChangePassword";
import AppSettings from "./pages/shared/AppSettings";
import About from "./pages/shared/About";
import Faqs from "./pages/shared/Faqs";

import AdminDashboard from "./pages/admin/Dashboard";
import AdminUsers from "./pages/admin/Users";
import AdminManagers from "./pages/admin/Managers";
import AdminVenues from "./pages/admin/Venues";
import AdminVenueDetails from "./pages/admin/VenueDetails";
import AdminSettings from "./pages/admin/Settings";

import "./styles/global.css";
import "./styles/portal.css";

const HOME_FOR_ROLE = { admin: "/admin", manager: "/manager", user: "/" };

/** Keeps signed-in visitors away from the login/register screens. */
const GuestOnly = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated) {
    return <Navigate to={HOME_FOR_ROLE[user?.role] || "/"} replace />;
  }
  return children;
};

/** Sends anonymous visitors to login, remembering where they were headed. */
const RequireAuth = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }
  return children;
};

/** Account pages shared by players and managers. */
const accountRoutes = [
  <Route key="profile" path="/profile" element={<Profile />} />,
  <Route key="profile-edit" path="/profile/edit" element={<EditProfile />} />,
  <Route
    key="profile-password"
    path="/profile/password"
    element={<ChangePassword />}
  />,
  <Route key="settings" path="/settings" element={<AppSettings />} />,
  <Route key="about" path="/about" element={<About />} />,
  <Route key="faqs" path="/faqs" element={<Faqs />} />,
];

const PublicRoutes = () => (
  <Routes>
    <Route element={<PublicLayout />}>
      <Route index element={<Landing />} />
      <Route element={<PublicPage />}>
        <Route path="/venues" element={<VenueList />} />
        <Route path="/venues/:venueId" element={<VenueDetail />} />
        <Route path="/events" element={<EventList />} />
        <Route path="/events/:eventId" element={<EventDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/faqs" element={<Faqs />} />
      </Route>
    </Route>

    <Route
      path="/login"
      element={
        <GuestOnly>
          <Login />
        </GuestOnly>
      }
    />
    <Route
      path="/register"
      element={
        <GuestOnly>
          <Register />
        </GuestOnly>
      }
    />
    <Route
      path="/verify-otp"
      element={
        <GuestOnly>
          <VerifyOtp />
        </GuestOnly>
      }
    />

    {/* Anything else needs an account. */}
    <Route
      path="*"
      element={
        <RequireAuth>
          <Navigate to="/" replace />
        </RequireAuth>
      }
    />
  </Routes>
);

const UserRoutes = () => (
  <Routes>
    <Route element={<PortalLayout role="user" />}>
      <Route index element={<UserHome />} />
      <Route path="/venues" element={<VenueList />} />
      <Route path="/venues/:venueId" element={<VenueDetail />} />
      <Route path="/events" element={<EventList />} />
      <Route path="/events/:eventId" element={<EventDetail />} />
      <Route path="/book" element={<CreateBooking />} />
      <Route path="/bookings" element={<UserBookings />} />
      <Route path="/bookings/:bookingId" element={<BookingDetail />} />
      <Route
        path="/bookings/:bookingId/payment"
        element={<PaymentSubmission />}
      />
      <Route path="/favorites" element={<Favorites />} />
      <Route path="/refunds" element={<Refunds />} />
      <Route path="/assistant" element={<Assistant />} />
      {accountRoutes}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
);

const ManagerRoutes = () => (
  <Routes>
    <Route element={<PortalLayout role="manager" />}>
      <Route path="/manager" element={<ManagerDashboard />} />
      <Route path="/manager/bookings" element={<ManagerBookings />} />
      <Route
        path="/manager/bookings/:bookingId/verify"
        element={<PaymentVerification />}
      />
      <Route
        path="/manager/create-booking"
        element={<CreateBooking mode="manager" />}
      />
      <Route path="/manager/venues" element={<ManagerVenues />} />
      <Route path="/manager/venues/new" element={<VenueForm />} />
      <Route path="/manager/venues/:venueId" element={<ManagerVenueDetail />} />
      <Route path="/manager/venues/:venueId/edit" element={<VenueForm />} />
      <Route path="/manager/courts/new" element={<CourtForm />} />
      <Route path="/manager/courts/:courtId/edit" element={<CourtForm />} />
      <Route
        path="/manager/courts/:courtId/bookings"
        element={<CourtBookings />}
      />
      <Route path="/manager/vacations" element={<Vacations />} />
      <Route path="/manager/events" element={<ManagerEvents />} />
      <Route path="/manager/events/new" element={<EventForm />} />
      <Route path="/manager/events/:eventId" element={<ManagerEventDetail />} />
      <Route path="/manager/events/:eventId/edit" element={<EventForm />} />
      <Route path="/manager/refunds" element={<ManagerRefunds />} />
      {accountRoutes}
      <Route path="*" element={<Navigate to="/manager" replace />} />
    </Route>
  </Routes>
);

const AdminRoutes = () => (
  <AdminProvider>
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/managers" element={<AdminManagers />} />
        <Route path="/admin/venues" element={<AdminVenues />} />
        <Route
          path="/admin/venues/:venueId"
          element={<AdminVenueDetails />}
        />
        <Route path="/admin/settings" element={<AdminSettings />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  </AdminProvider>
);

const AppRoutes = () => {
  const { loading, isAuthenticated, user } = useAuth();

  if (loading) return <Loader full label="Loading PlayConnect..." />;

  if (!isAuthenticated) return <PublicRoutes />;
  if (user?.role === "admin") return <AdminRoutes />;
  if (user?.role === "manager") return <ManagerRoutes />;
  return <UserRoutes />;
};

const App = () => (
  <Router>
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
          <ToastHost />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  </Router>
);

export default App;
