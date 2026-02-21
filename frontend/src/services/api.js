import axios from 'axios';

const STORAGE_KEY = 'ems_auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const auth = raw ? JSON.parse(raw) : null;

    if (auth?.token) {
      config.headers.Authorization = `Bearer ${auth.token}`;
    }
  } catch (_error) {
  }

  return config;
});

export const employeeApi = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (payload) => api.post('/employees', payload),
  update: (id, payload) => api.put(`/employees/${id}`, payload),
  uploadPhoto: (id, formData) => api.put(`/employees/${id}/photo`, formData),
  remove: (id) => api.delete(`/employees/${id}`),
  getDashboard: () => api.get('/employees/analytics/dashboard'),
  exportCsv: (params) => api.get('/employees/export/csv', { params, responseType: 'blob' }),
};

export const authApi = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  me: () => api.get('/auth/me'),
};

export const getApiErrorMessage = (error) => {
  return error?.response?.data?.message || 'Something went wrong. Please try again.';
};
