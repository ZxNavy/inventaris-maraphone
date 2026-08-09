import axios from 'axios';

// Ganti sesuai alamat backend Express kamu
const BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Selipkan token JWT ke setiap request, kecuali endpoint login
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const isLogin = config.url?.includes('/auth/login');
  if (token && !isLogin) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Kalau token invalid/expired (401), otomatis logout & lempar ke halaman login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('role');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
