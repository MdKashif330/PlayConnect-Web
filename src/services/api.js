import apiService from "./apiService";

/**
 * Thin wrappers around the PlayConnect REST API. Paths mirror the mobile app
 * one-for-one so both clients stay in sync.
 */

export const authAPI = {
  login: (email, password) =>
    apiService.post("/api/auth/login", { email, password }),
  sendRegistrationOtp: (payload) =>
    apiService.post("/api/auth/send-registration-otp", payload),
  completeRegistration: (email, otp) =>
    apiService.post("/api/auth/complete-registration", { email, otp }),
  resendRegistrationOtp: (email) =>
    apiService.post("/api/auth/resend-registration-otp", { email }),
  me: () => apiService.get("/api/auth/me"),
  updateProfile: (payload) =>
    apiService.put("/api/auth/update-profile", payload),
  changePassword: (currentPassword, newPassword) =>
    apiService.put("/api/auth/change-password", {
      currentPassword,
      newPassword,
    }),
  deleteAccount: () => apiService.delete("/api/auth/delete-account"),
  uploadProfileImage: (file) => {
    const form = new FormData();
    form.append("image", file);
    return apiService.upload("/api/auth/upload-profile-image", form);
  },
};

export const userAPI = {
  getFavorites: () => apiService.get("/api/users/favorites"),
  addFavorite: (venueId) =>
    apiService.post(`/api/users/favorites/${venueId}`, {}),
  removeFavorite: (venueId) =>
    apiService.delete(`/api/users/favorites/${venueId}`),
  updateLocation: (latitude, longitude) =>
    apiService.post("/api/users/location", { latitude, longitude }),
};

export const venueAPI = {
  list: (params) => apiService.get("/api/venues", null, params),
  get: (id) => apiService.get(`/api/venues/${id}`),
  courts: (id) => apiService.get(`/api/venues/${id}/courts`),
};

export const courtAPI = {
  get: (id) => apiService.get(`/api/courts/${id}`),
  byVenue: (venueId) => apiService.get(`/api/courts/venue/${venueId}`),
  bookedSlots: (courtId, date) =>
    apiService.get("/api/slots", null, { courtId, date }),
};

export const bookingAPI = {
  create: (payload) => apiService.post("/api/bookings", payload),
  myBookings: () => apiService.get("/api/bookings/user"),
  get: (id) => apiService.get(`/api/bookings/${id}`),
  cancel: (id) => apiService.put(`/api/bookings/${id}/cancel`, {}),
  bookedDates: (params) => apiService.get("/api/bookings/dates", null, params),
  paymentMethods: (id) => apiService.get(`/api/bookings/${id}/payment-methods`),
  submitPayment: (id, { paymentMethod, transactionId, file }) => {
    const form = new FormData();
    form.append("paymentMethod", paymentMethod);
    if (transactionId) form.append("transactionId", transactionId);
    if (file) form.append("paymentProof", file);
    return apiService.upload(`/api/bookings/${id}/submit-payment`, form);
  },
};

export const managerBookingAPI = {
  byStatus: (status) => apiService.get(`/api/bookings/manager/status/${status}`),
  history: () => apiService.get("/api/bookings/manager/history"),
  reservations: () => apiService.get("/api/bookings/manager/reservations"),
  stats: () => apiService.get("/api/bookings/manager/stats"),
  byDate: (date) => apiService.get(`/api/bookings/manager/date/${date}`),
  updateStatus: (id, status, notes) =>
    apiService.put(`/api/bookings/manager/${id}/status`, { status, notes }),
  requestPayment: (id, paymentRequestNote) =>
    apiService.post(`/api/bookings/manager/${id}/request-payment`, {
      paymentRequestNote,
    }),
  verifyPayment: (id, isApproved, rejectionReason) =>
    apiService.post(`/api/bookings/manager/${id}/verify-payment`, {
      isApproved,
      rejectionReason,
    }),
  reject: (id, rejectionReason) =>
    apiService.post(`/api/bookings/manager/${id}/reject`, { rejectionReason }),
  courtBookings: (courtId, status) =>
    apiService.get(
      `/api/manager/courts/${courtId}/bookings`,
      null,
      status ? { status } : undefined,
    ),
};

export const managerAPI = {
  venues: () => apiService.get("/api/manager/venues"),
  venue: (id) => apiService.get(`/api/manager/venues/${id}`),
  createVenue: (payload) => apiService.post("/api/manager/venues", payload),
  updateVenue: (id, payload) =>
    apiService.put(`/api/manager/venues/${id}`, payload),
  deleteVenue: (id) => apiService.delete(`/api/manager/venues/${id}`),
  uploadVenueImage: (file) => {
    const form = new FormData();
    form.append("image", file);
    return apiService.upload("/api/manager/venues/upload-image", form);
  },

  courts: (venueId) =>
    apiService.get("/api/manager/courts", null, venueId ? { venue: venueId } : undefined),
  createCourt: (payload) => apiService.post("/api/manager/courts", payload),
  updateCourt: (id, payload) =>
    apiService.put(`/api/manager/courts/${id}`, payload),
  deleteCourt: (id) => apiService.delete(`/api/manager/courts/${id}`),
  uploadCourtImage: (file) => {
    const form = new FormData();
    form.append("image", file);
    return apiService.upload("/api/manager/courts/upload-image", form);
  },
};

export const vacationAPI = {
  list: () => apiService.get("/api/vacations"),
  byVenue: (venueId) => apiService.get(`/api/vacations/venue/${venueId}`),
  check: (venueId, date) =>
    apiService.get("/api/vacations/check", null, { venueId, date }),
  create: (payload) => apiService.post("/api/vacations", payload),
  update: (id, payload) => apiService.put(`/api/vacations/${id}`, payload),
  remove: (id) => apiService.delete(`/api/vacations/${id}`),
};

export const eventAPI = {
  publicList: (params) => apiService.get("/api/events/public", null, params),
  publicGet: (id) => apiService.get(`/api/events/public/${id}`),
  register: (id) => apiService.post(`/api/events/${id}/register`, {}),
  unregister: (id) => apiService.delete(`/api/events/${id}/register`),
  myEvents: () => apiService.get("/api/events/user/registered"),

  managerList: () => apiService.get("/api/events/manager"),
  managerGet: (id) => apiService.get(`/api/events/manager/${id}`),
  create: (payload) => apiService.post("/api/events", payload),
  update: (id, payload) => apiService.put(`/api/events/${id}`, payload),
  remove: (id) => apiService.delete(`/api/events/${id}`),
};

export const refundAPI = {
  create: (payload) => apiService.post("/api/refunds", payload),
  mine: () => apiService.get("/api/refunds/my-refunds"),
  get: (id) => apiService.get(`/api/refunds/${id}`),
  managerList: () => apiService.get("/api/refunds/manager/refunds"),
  updateStatus: (id, status, adminResponse) =>
    apiService.put(`/api/refunds/${id}/status`, { status, adminResponse }),
};

export const chatbotAPI = {
  query: (message, coords) =>
    apiService.post("/api/chatbot/query", {
      message,
      latitude: coords?.latitude,
      longitude: coords?.longitude,
    }),
};

export const adminAPI = {
  users: () => apiService.get("/api/admin/users"),
  venues: () => apiService.get("/api/admin/venues"),
  makeManager: (id) => apiService.put(`/api/admin/make-manager/${id}`, {}),
  deleteUser: (id) => apiService.delete(`/api/admin/users/${id}`),
  deleteManager: (id) => apiService.delete(`/api/admin/managers/${id}`),
  verifyUser: (id) => apiService.put(`/api/admin/approve/${id}`, {}),
};
