import axios from 'axios';

const API_BASE_URL = 'http://192.168.0.244:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Store for auth event callbacks
let authEventCallbacks = [];

// Add JWT token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Enhanced error handling with better user feedback
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error;

    if (response?.status === 401) {
      const isTokenExpired = response.data?.message?.includes('expired') ||
                            response.data?.message?.includes('Invalid');

      // Clear authentication data
      localStorage.removeItem('authToken');
      localStorage.removeItem('currentUser');

      // Notify components about auth failure
      authEventCallbacks.forEach(callback => {
        callback({
          type: 'AUTH_ERROR',
          message: isTokenExpired ? 'Your session has expired. Please log in again.' : 'Authentication failed. Please log in.',
          isTokenExpired
        });
      });

      // Only redirect if not already on login page
      if (!window.location.pathname.includes('/login')) {
        setTimeout(() => {
          window.location.href = '/login';
        }, 100);
      }
    }

    // Enhanced error object with user-friendly messages
    const enhancedError = {
      ...error,
      userMessage: getUserFriendlyMessage(error)
    };

    return Promise.reject(enhancedError);
  }
);

// Helper function to get user-friendly error messages
function getUserFriendlyMessage(error) {
  const { response } = error;

  if (!response) {
    return 'Network error. Please check your internet connection.';
  }

  switch (response.status) {
    case 400:
      return response.data?.message || 'Invalid request. Please check your input.';
    case 401:
      return 'Authentication required. Please log in.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return response.data?.message || 'A conflict occurred. The resource may already exist.';
    case 500:
      return 'Server error. Please try again later.';
    default:
      return response.data?.message || 'An unexpected error occurred.';
  }
}

// Function to register auth event callbacks
export function onAuthEvent(callback) {
  authEventCallbacks.push(callback);

  // Return unsubscribe function
  return () => {
    authEventCallbacks = authEventCallbacks.filter(cb => cb !== callback);
  };
}

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  validateToken: () => api.post('/auth/validate'),
};

export const userAPI = {
  createUser: (userData) => api.post('/users', userData),
  getUserById: (id) => api.get(`/users/${id}`),
  getUserByEmail: (email) => api.get(`/users/email/${email}`),
};

export const businessAPI = {
  createBusiness: (businessData) => api.post('/businesses', businessData),
  getBusinessById: (id) => api.get(`/businesses/${id}`),
  searchBusinesses: (params) => api.get('/businesses/search', { params }),
  getBusinessesByOwner: (ownerId) => api.get(`/businesses/owner/${ownerId}`),
};

export default api;