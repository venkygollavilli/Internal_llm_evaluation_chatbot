import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

// API base URL - use Vite proxy in development, or environment variable in production
// Vite proxy is configured in vite.config.ts to forward /api to http://localhost:8001
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor with enhanced error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Handle network errors
    if (!error.response) {
      if (error.request) {
        // Request was made but no response received
        console.error('Network error: No response from server');
        return Promise.reject(new Error('Network error. Please check your connection and try again.'));
      } else {
        // Error in request setup
        console.error('Request error:', error.message);
        return Promise.reject(new Error('Request failed. Please try again.'));
      }
    }

    // Handle HTTP errors
    const status = error.response.status;
    const data = error.response.data as { detail?: string; message?: string };

    switch (status) {
      case 401:
        // Unauthorized - clear token and redirect
      localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (window.location.pathname !== '/') {
      window.location.href = "/";
    }
        return Promise.reject(new Error('Session expired. Please login again.'));

      case 403:
        // Forbidden
        return Promise.reject(new Error(data.detail || data.message || 'Access denied. You do not have permission to perform this action.'));

      case 404:
        // Not found
        return Promise.reject(new Error(data.detail || data.message || 'Resource not found.'));

      case 422:
        // Validation error
        return Promise.reject(new Error(data.detail || data.message || 'Validation error. Please check your input.'));

      case 429:
        // Rate limit
        return Promise.reject(new Error('Too many requests. Please wait a moment and try again.'));

      case 500:
      case 502:
      case 503:
      case 504:
        // Server errors
        return Promise.reject(new Error('Server error. Please try again later.'));

      default:
        // Other errors
        const errorMessage = data.detail || data.message || error.message || 'An unexpected error occurred.';
        return Promise.reject(new Error(errorMessage));
    }
  }
);

export default api;
