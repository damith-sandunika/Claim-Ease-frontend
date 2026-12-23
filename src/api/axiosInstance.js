import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('claimease_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthEndpoint = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
      if (!isAuthEndpoint) {
        localStorage.removeItem('claimease_token');
        localStorage.removeItem('claimease_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Something went wrong') {
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your internet connection and try again.';
  }
  if (!error?.response && error?.request) {
    return 'Unable to reach the server. Please check your network connection.';
  }
  const data = error?.response?.data;
  if (data?.errors && typeof data.errors === 'object') {
    const firstErr = Object.values(data.errors)[0];
    if (firstErr) return `${data.message ? `${data.message}: ` : ''}${firstErr}`;
  }
  return data?.message || error?.message || fallback;
}

export default axiosInstance;
