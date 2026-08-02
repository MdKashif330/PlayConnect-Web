const BACKEND_PORT = 5000;

/**
 * The API lives on port 5000 of whichever host is serving the site, so opening
 * the app on localhost or on a LAN IP both work without editing this file.
 * Set REACT_APP_API_URL to point somewhere else.
 */
const inferApiUrl = () => {
  if (process.env.REACT_APP_API_URL) return process.env.REACT_APP_API_URL;
  if (typeof window === "undefined") return `http://localhost:${BACKEND_PORT}`;
  const { protocol, hostname } = window.location;
  return `${protocol}//${hostname}:${BACKEND_PORT}`;
};

export const API_URL = inferApiUrl().replace(/\/+$/, "");

export const TOKEN_KEY = "pc_token";
export const USER_KEY = "pc_user";

export const CURRENCY = "PKR";

export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("data:")) return path;
  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};
