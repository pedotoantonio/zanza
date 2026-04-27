import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth interceptor
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Admin API
export const adminApi = {
  // Auth
  login: (data: { email: string; password: string }) =>
    api.post('/auth/admin/login', data),

  // Dashboard stats
  getStats: () => api.get('/admin/stats'),

  // Users
  getUsers: (params?: { page?: number; limit?: number; kycLevel?: string }) =>
    api.get('/admin/users', { params }),
  getUserById: (id: string) => api.get(`/admin/users/${id}`),
  updateUserKyc: (id: string, kycLevel: string) =>
    api.put(`/admin/users/${id}/kyc`, { kycLevel }),

  // Listings
  getListings: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/admin/listings', { params }),
  getListingById: (id: string) => api.get(`/admin/listings/${id}`),
  updateListingStatus: (id: string, status: string) =>
    api.put(`/admin/listings/${id}/status`, { status }),

  // Deals
  getDeals: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/admin/deals', { params }),
  getDealById: (id: string) => api.get(`/admin/deals/${id}`),
  resolveDeal: (id: string, resolution: { winner: 'scout' | 'skilled'; reason: string }) =>
    api.post(`/admin/deals/${id}/resolve`, resolution),

  // Disputes
  getDisputes: (params?: { page?: number; limit?: number }) =>
    api.get('/admin/disputes', { params }),
  resolveDispute: (id: string, data: { resolution: string; notes?: string }) =>
    api.post(`/admin/disputes/${id}/resolve`, data),
};
