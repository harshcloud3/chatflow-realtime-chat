import axios from 'axios';

// Get API URL from env, default to local development port 5000
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Response interceptor to format errors standardly
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const customError = {
      message: error.response?.data?.error || error.message || 'API request failed',
      status: error.response?.status,
      originalError: error,
    };
    return Promise.reject(customError);
  }
);

// REST Client requests
export const messageService = {
  getHistory: async () => {
    return api.get('/messages');
  },
  sendMessage: async (username, message) => {
    return api.post('/messages', { username, message });
  },
};

export default api;
