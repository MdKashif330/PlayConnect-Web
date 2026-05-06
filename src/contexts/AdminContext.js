import React, { createContext, useState, useContext, useEffect } from "react";
import apiService from "../services/apiService";

const AdminContext = createContext();

export const useAdmin = () => useContext(AdminContext);

export const AdminProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [vibration, setVibration] = useState(
    localStorage.getItem("vibration") !== "false",
  );
  const [language, setLanguage] = useState(
    localStorage.getItem("language") || "en",
  );

  const [users, setUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [pendingManagers, setPendingManagers] = useState([]);
  const [venues, setVenues] = useState([]); // Add this
  const [loading, setLoading] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("adminToken"));
  const [regularUsers, setRegularUsers] = useState([]);
  const [managersList, setManagersList] = useState([]);

  useEffect(() => {
    localStorage.setItem("theme", theme);
    localStorage.setItem("vibration", vibration);
    localStorage.setItem("language", language);
  }, [theme, vibration, language]);

  useEffect(() => {
    if (token) {
      loadAllData();
    }
  }, [token]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      await loadPendingUsers();
      await loadPendingManagers();
      await loadAllUsers();
      await loadAllVenues(); // Add this
    } catch (error) {
      console.error("Error loading data:", error);
      addNotification("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadPendingUsers = async () => {
    try {
      const data = await apiService.get("/api/admin/pending-users", token);
      setPendingUsers(data);
    } catch (error) {
      console.error("Error loading pending users:", error);
    }
  };

  const loadPendingManagers = async () => {
    try {
      const data = await apiService.get("/api/admin/pending-managers", token);
      setPendingManagers(data);
    } catch (error) {
      console.error("Error loading pending managers:", error);
    }
  };

  const loadAllUsers = async () => {
    try {
      const data = await apiService.get("/api/admin/users", token);
      setUsers(data);
      const regularUsers = data.filter((u) => u.role === "user");
      setRegularUsers(regularUsers);
      const managersList = data.filter((u) => u.role === "manager");
      setManagersList(managersList);
    } catch (error) {
      console.error("Error loading all users:", error);
    }
  };

  // Add this function to load venues
  const loadAllVenues = async () => {
    try {
      const data = await apiService.get("/api/admin/venues", token);
      setVenues(data);
    } catch (error) {
      console.error("Error loading venues:", error);
    }
  };

  // Add this function to get venues by manager
  const getVenuesByManager = (managerId) => {
    return venues.filter((venue) => venue.manager === managerId);
  };

  const addNotification = (message, type) => {
    const newNotification = {
      id: Date.now(),
      message,
      type,
      read: false,
      timestamp: new Date().toISOString(),
    };
    setNotifications((prev) => [newNotification, ...prev]);

    if (vibration && window.navigator?.vibrate) {
      window.navigator.vibrate(200);
    }

    setTimeout(() => {
      setNotifications((prev) =>
        prev.filter((n) => n.id !== newNotification.id),
      );
    }, 5000);
  };

  const adminLogin = async (email, password) => {
    setLoading(true);
    try {
      console.log("Attempting login with:", email, password);
      const response = await apiService.post("/api/auth/login", {
        email,
        password,
      });

      console.log("Login response:", response);

      if (response.user.role !== "admin") {
        addNotification("Access denied. Admin only.", "error");
        return false;
      }

      if (response.token) {
        setToken(response.token);
        localStorage.setItem("adminToken", response.token);
        setAdmin(response.user);
        addNotification(`Welcome back, ${response.user.name}!`, "success");
        await loadAllData();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Login error details:", error);
      addNotification(error.message || "Login failed", "error");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const adminLogout = () => {
    setToken(null);
    localStorage.removeItem("adminToken");
    setAdmin(null);
    setUsers([]);
    setPendingUsers([]);
    setPendingManagers([]);
    setRegularUsers([]);
    setManagersList([]);
    setVenues([]); // Add this
    addNotification("Logged out successfully", "success");
  };

  const approveUser = async (userId) => {
    try {
      await apiService.put(`/api/admin/approve/${userId}`, {}, token);
      await loadPendingUsers();
      await loadAllUsers();
      addNotification("User approved successfully", "success");
      return true;
    } catch (error) {
      addNotification(error.message || "Failed to approve user", "error");
      return false;
    }
  };

  const approveManager = async (managerId) => {
    try {
      await apiService.put(
        `/api/admin/approve-manager/${managerId}`,
        {},
        token,
      );
      await loadPendingManagers();
      await loadAllUsers();
      addNotification("Manager approved successfully", "success");
      return true;
    } catch (error) {
      addNotification(error.message || "Failed to approve manager", "error");
      return false;
    }
  };

  const rejectUser = async (userId) => {
    try {
      await apiService.delete(`/api/admin/users/${userId}`, token);
      setUsers((prev) => prev.filter((user) => user._id !== userId));
      setRegularUsers((prev) => prev.filter((user) => user._id !== userId));
      setPendingUsers((prev) => prev.filter((user) => user._id !== userId));
      addNotification("User rejected and removed", "warning");
      return true;
    } catch (error) {
      addNotification(error.message || "Failed to reject user", "error");
      return false;
    }
  };

  const rejectManager = async (managerId) => {
    try {
      await apiService.delete(`/api/admin/managers/${managerId}`, token);
      setUsers((prev) => prev.filter((user) => user._id !== managerId));
      setManagersList((prev) =>
        prev.filter((manager) => manager._id !== managerId),
      );
      setPendingManagers((prev) =>
        prev.filter((manager) => manager._id !== managerId),
      );
      addNotification("Manager rejected and removed", "warning");
      return true;
    } catch (error) {
      addNotification(error.message || "Failed to reject manager", "error");
      return false;
    }
  };

  const makeManager = async (userId) => {
    try {
      await apiService.put(`/api/admin/make-manager/${userId}`, {}, token);
      await loadAllUsers();
      addNotification("User promoted to manager", "success");
      return true;
    } catch (error) {
      addNotification(error.message || "Failed to promote user", "error");
      return false;
    }
  };

  const value = {
    notifications,
    users,
    pendingUsers,
    pendingManagers,
    venues,
    theme,
    vibration,
    language,
    loading,
    admin,
    regularUsers,
    managersList,
    isAuthenticated: !!token,
    setTheme,
    setVibration,
    setLanguage,
    approveUser,
    approveManager,
    rejectUser,
    rejectManager,
    makeManager,
    addNotification,
    adminLogin,
    adminLogout,
    loadAllData,
    getVenuesByManager, // Add this helper function
  };

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
};
