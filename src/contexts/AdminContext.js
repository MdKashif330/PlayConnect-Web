import React, { createContext, useContext, useEffect, useState } from "react";
import { adminAPI } from "../services/api";
import { useAuth } from "./AuthContext";
import { useTheme } from "./ThemeContext";
import { useToast } from "./ToastContext";

const AdminContext = createContext();

export const useAdmin = () => useContext(AdminContext);

export const AdminProvider = ({ children }) => {
  const { token, user, logout, isAdmin } = useAuth();
  const theme = useTheme();
  const { toasts, notify, dismiss } = useToast();

  const [users, setUsers] = useState([]);
  const [regularUsers, setRegularUsers] = useState([]);
  const [managersList, setManagersList] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);

  const addNotification = (message, type) => {
    notify(message, type);
    if (theme.vibration && window.navigator?.vibrate) {
      window.navigator.vibrate(200);
    }
  };

  const loadAllUsers = async () => {
    const data = await adminAPI.users();
    const list = Array.isArray(data) ? data : [];
    setUsers(list);
    setRegularUsers(list.filter((u) => u.role === "user"));
    setManagersList(list.filter((u) => u.role === "manager"));
  };

  const loadAllVenues = async () => {
    const data = await adminAPI.venues();
    setVenues(Array.isArray(data) ? data : []);
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadAllUsers(), loadAllVenues()]);
    } catch (error) {
      addNotification(error.message || "Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && isAdmin) loadAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, isAdmin]);

  const getVenuesByManager = (managerId) =>
    venues.filter((venue) => {
      const owner = venue.manager?._id || venue.manager;
      return String(owner) === String(managerId);
    });

  const makeManager = async (userId) => {
    try {
      await adminAPI.makeManager(userId);
      await loadAllUsers();
      addNotification("User promoted to manager", "success");
      return true;
    } catch (error) {
      addNotification(error.message || "Failed to promote user", "error");
      return false;
    }
  };

  const deleteUser = async (userId) => {
    try {
      await adminAPI.deleteUser(userId);
      await loadAllUsers();
      addNotification("Account deleted successfully", "success");
      return true;
    } catch (error) {
      addNotification(error.message || "Failed to delete account", "error");
      return false;
    }
  };

  const deleteManager = async (managerId) => {
    try {
      await adminAPI.deleteManager(managerId);
      await loadAllUsers();
      addNotification("Manager deleted successfully", "success");
      return true;
    } catch (error) {
      addNotification(error.message || "Failed to delete manager", "error");
      return false;
    }
  };

  /**
   * Email verification is the normal path now; this is a manual override for
   * legacy accounts that were created before OTP signup existed.
   */
  const verifyUserManually = async (userId) => {
    try {
      await adminAPI.verifyUser(userId);
      await loadAllUsers();
      addNotification("Account marked as verified", "success");
      return true;
    } catch (error) {
      addNotification(error.message || "Failed to verify account", "error");
      return false;
    }
  };

  const adminLogout = () => {
    logout();
    setUsers([]);
    setRegularUsers([]);
    setManagersList([]);
    setVenues([]);
  };

  const value = {
    notifications: toasts,
    dismissNotification: dismiss,
    users,
    regularUsers,
    managersList,
    venues,
    loading,
    admin: user,
    isAuthenticated: !!token && isAdmin,

    theme: theme.theme,
    setTheme: theme.setTheme,
    vibration: theme.vibration,
    setVibration: theme.setVibration,
    language: theme.language,
    setLanguage: theme.setLanguage,

    addNotification,
    loadAllData,
    getVenuesByManager,
    makeManager,
    deleteUser,
    deleteManager,
    verifyUserManually,
    adminLogout,
  };

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
};
