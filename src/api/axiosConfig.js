import axios from 'axios';

// Get the API base URL from environment variables, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

// Create a new Axios instance
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/`, // Your Django backend URL
});

// Use an interceptor to add the JWT token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;
