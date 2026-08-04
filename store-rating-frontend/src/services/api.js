import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor to handle 401s and standardize errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized (clear token, redirect to login)
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth-error'));
    }

    // Extract the backend's standardized error message
    const backendMessage =
      error.response?.data?.error || error.response?.data?.message || 'An unexpected error occurred.';
    const customError = new Error(backendMessage);
    customError.status = error.response?.status;
    customError.details = error.response?.data?.error;

    return Promise.reject(customError);
  },
);

export default api;
