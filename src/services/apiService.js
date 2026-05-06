import axios from "axios";

const API_BASE_URL = "http://10.26.142.68:5000";

const apiService = {
  get: async (endpoint, token = null) => {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
        headers,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  post: async (endpoint, data, token = null) => {
    try {
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const response = await axios.post(`${API_BASE_URL}${endpoint}`, data, {
        headers,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  put: async (endpoint, data, token = null) => {
    try {
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const response = await axios.put(`${API_BASE_URL}${endpoint}`, data, {
        headers,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  delete: async (endpoint, token = null) => {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await axios.delete(`${API_BASE_URL}${endpoint}`, {
        headers,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default apiService;
