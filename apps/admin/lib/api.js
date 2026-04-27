"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminApi = exports.api = void 0;
const axios_1 = __importDefault(require("axios"));
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';
exports.api = axios_1.default.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});
// Add auth interceptor
exports.api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('admin_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});
// Admin API
exports.adminApi = {
    // Auth
    login: (data) => exports.api.post('/auth/admin/login', data),
    // Dashboard stats
    getStats: () => exports.api.get('/admin/stats'),
    // Users
    getUsers: (params) => exports.api.get('/admin/users', { params }),
    getUserById: (id) => exports.api.get(`/admin/users/${id}`),
    updateUserKyc: (id, kycLevel) => exports.api.put(`/admin/users/${id}/kyc`, { kycLevel }),
    // Listings
    getListings: (params) => exports.api.get('/admin/listings', { params }),
    getListingById: (id) => exports.api.get(`/admin/listings/${id}`),
    updateListingStatus: (id, status) => exports.api.put(`/admin/listings/${id}/status`, { status }),
    // Deals
    getDeals: (params) => exports.api.get('/admin/deals', { params }),
    getDealById: (id) => exports.api.get(`/admin/deals/${id}`),
    resolveDeal: (id, resolution) => exports.api.post(`/admin/deals/${id}/resolve`, resolution),
    // Disputes
    getDisputes: (params) => exports.api.get('/admin/disputes', { params }),
    resolveDispute: (id, data) => exports.api.post(`/admin/disputes/${id}/resolve`, data),
};
//# sourceMappingURL=api.js.map