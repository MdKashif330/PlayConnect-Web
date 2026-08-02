import axios from "axios";
import { API_URL, TOKEN_KEY } from "../config";

const client = axios.create({ baseURL: API_URL });

const authHeader = (token) => {
  const bearer = token || localStorage.getItem(TOKEN_KEY);
  return bearer ? { Authorization: `Bearer ${bearer}` } : {};
};

// Callers read `error.message`, so collapse axios/network failures into the
// same `{ message }` shape the backend already returns.
const normalize = (error) => {
  const data = error.response?.data;
  if (data && typeof data === "object") {
    return Object.assign(new Error(data.message || "Request failed"), data);
  }
  if (error.response?.status) {
    return new Error(`Request failed (${error.response.status})`);
  }
  return new Error(
    error.message === "Network Error"
      ? "Cannot reach the server. Check your connection."
      : error.message || "Request failed",
  );
};

const apiService = {
  get: async (endpoint, token = null, params = undefined) => {
    try {
      const response = await client.get(endpoint, {
        headers: authHeader(token),
        params,
      });
      return response.data;
    } catch (error) {
      throw normalize(error);
    }
  },

  post: async (endpoint, data, token = null) => {
    try {
      const response = await client.post(endpoint, data, {
        headers: { "Content-Type": "application/json", ...authHeader(token) },
      });
      return response.data;
    } catch (error) {
      throw normalize(error);
    }
  },

  put: async (endpoint, data, token = null) => {
    try {
      const response = await client.put(endpoint, data, {
        headers: { "Content-Type": "application/json", ...authHeader(token) },
      });
      return response.data;
    } catch (error) {
      throw normalize(error);
    }
  },

  delete: async (endpoint, token = null) => {
    try {
      const response = await client.delete(endpoint, {
        headers: authHeader(token),
      });
      return response.data;
    } catch (error) {
      throw normalize(error);
    }
  },

  upload: async (endpoint, formData, token = null, method = "post") => {
    try {
      const response = await client.request({
        url: endpoint,
        method,
        data: formData,
        headers: authHeader(token),
      });
      return response.data;
    } catch (error) {
      throw normalize(error);
    }
  },
};

export default apiService;
