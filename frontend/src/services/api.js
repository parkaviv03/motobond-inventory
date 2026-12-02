import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getApiErrorMessage(error, fallback = 'An unexpected error occurred') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

export const productsApi = {
  list: (params) => api.get('/products', { params }).then((r) => r.data),
  categories: () => api.get('/products/categories').then((r) => r.data),
  getById: (id) => api.get(`/products/${id}`).then((r) => r.data),
  create: (payload) => api.post('/products', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/products/${id}`, payload).then((r) => r.data),
  toggleActive: (id, payload = {}) =>
    api.patch(`/products/${id}/deactivate`, payload).then((r) => r.data),
};

export const rollsApi = {
  list: (params) => api.get('/rolls', { params }).then((r) => r.data),
  getById: (id) => api.get(`/rolls/${id}`).then((r) => r.data),
  getByProduct: (productId, params) =>
    api.get(`/rolls/product/${productId}`, { params }).then((r) => r.data),
  cut: (payload) => api.post('/rolls/cut', payload).then((r) => r.data),
  adjust: (id, payload) => api.patch(`/rolls/${id}/adjust`, payload).then((r) => r.data),
};

export const vendorsApi = {
  list: (params) => api.get('/vendors', { params }).then((r) => r.data),
  getById: (id) => api.get(`/vendors/${id}`).then((r) => r.data),
  create: (payload) => api.post('/vendors', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/vendors/${id}`, payload).then((r) => r.data),
};

export const purchasesApi = {
  list: (params) => api.get('/purchases', { params }).then((r) => r.data),
  getById: (id) => api.get(`/purchases/${id}`).then((r) => r.data),
  create: (payload) => api.post('/purchases', payload).then((r) => r.data),
};

export const transactionsApi = {
  list: (params) => api.get('/transactions', { params }).then((r) => r.data),
  getById: (id) => api.get(`/transactions/${id}`).then((r) => r.data),
};

export const dashboardApi = {
  stats: () => api.get('/dashboard/stats').then((r) => r.data),
  lowStock: () => api.get('/dashboard/low-stock').then((r) => r.data),
  recentTransactions: (limit = 10) =>
    api.get('/dashboard/recent-transactions', { params: { limit } }).then((r) => r.data),
};

export const enquiriesApi = {
  create: (payload) => api.post('/enquiries', payload).then((r) => r.data),
  list: () => api.get('/enquiries').then((r) => r.data),
};

export default api;
