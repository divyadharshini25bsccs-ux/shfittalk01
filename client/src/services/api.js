import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  timeout: 20000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage =
      error?.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'The request took too long. Please try again.'
        : 'Unable to reach the server. Please check your connection and try again.');

    const normalizedError = new Error(serverMessage);
    normalizedError.status = error?.response?.status || 0;
    normalizedError.code = error?.response?.data?.code || 'NETWORK_ERROR';
    normalizedError.details = error?.response?.data?.errors || null;
    return Promise.reject(normalizedError);
  }
);

export default api;
