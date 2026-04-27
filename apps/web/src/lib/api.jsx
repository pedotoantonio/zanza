import axios from 'axios';
import { useAuthStore } from '@/stores/auth';
const API_BASE_URL = '/api/v1';
export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});
// Request interceptor to add auth token
api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));
// Response interceptor for token refresh
api.interceptors.response.use((response) => response, async (error) => {
    const originalRequest = error.config;
    // If 401 and not already retrying, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
            const refreshToken = useAuthStore.getState().refreshToken;
            if (!refreshToken) {
                throw new Error('No refresh token');
            }
            const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                refreshToken,
            });
            const { accessToken, refreshToken: newRefreshToken } = response.data.data.tokens;
            useAuthStore.getState().setTokens(accessToken, newRefreshToken);
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return api(originalRequest);
        }
        catch (refreshError) {
            useAuthStore.getState().logout();
            window.location.href = '/login';
            return Promise.reject(refreshError);
        }
    }
    return Promise.reject(error);
});
// Auth API
export const authApi = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
    logout: () => api.post('/auth/logout'),
};
// Users API
export const usersApi = {
    getProfile: () => api.get('/users/me'),
    updateProfile: (data) => api.put('/users/me', data),
    updateIban: (iban) => api.put('/users/me/iban', { iban }),
    getPublicProfile: (id) => api.get(`/users/${id}`),
    getReputation: (id) => api.get(`/users/${id}/reputation`),
    getReviews: (id, params) => api.get(`/users/${id}/reviews`, { params }),
};
// Listings API
export const listingsApi = {
    search: (params) => api.get('/listings', { params }),
    getById: (id) => api.get(`/listings/${id}`),
    create: (data) => api.post('/listings', data),
    update: (id, data) => api.put(`/listings/${id}`, data),
    publish: (id) => api.post(`/listings/${id}/publish`),
    getMyListings: (params) => api.get('/listings/mine', { params }),
};
// Deals API
export const dealsApi = {
    manifestInterest: (listingId) => api.post('/deals/interest', { listingId }),
    proposeTerms: (dealId, proposedAmount) => api.post('/deals/terms', { dealId, proposedAmount }),
    acceptTerms: (dealId) => api.post('/deals/accept', { dealId }),
    reject: (dealId, reason) => api.post('/deals/reject', { dealId, reason }),
    submitOutcome: (dealId, evidenceDescription) => api.post('/deals/outcome', { dealId, evidenceDescription }),
    confirmOutcome: (dealId, confirmed, contestReason) => api.post('/deals/confirm', { dealId, confirmed, contestReason }),
    getById: (id) => api.get(`/deals/${id}`),
    getMyDeals: (params) => api.get('/deals/mine', { params }),
};
// Vault API
export const vaultApi = {
    create: (data) => api.post('/vault', data),
    access: (id, dealId) => api.get(`/vault/${id}/access`, { params: { dealId } }),
    getAccessLogs: (listingId) => api.get(`/vault/listing/${listingId}/logs`),
};
