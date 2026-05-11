import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  withCredentials: false
});

api.interceptors.request.use((config) => {
  const auth = localStorage.getItem('unipulse-auth');
  if (auth) {
    const { accessToken } = JSON.parse(auth);
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('unipulse-auth');
      window.dispatchEvent(new Event('unipulse-auth-changed'));
    }
    return Promise.reject(error);
  }
);

export default api;