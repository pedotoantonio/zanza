"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.vaultApi = exports.dealsApi = exports.listingsApi = exports.usersApi = exports.authApi = exports.tokenStorage = exports.api = void 0;
const axios_1 = __importDefault(require("axios"));
const SecureStore = __importStar(require("expo-secure-store"));
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
exports.api = axios_1.default.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});
// Token storage keys
const ACCESS_TOKEN_KEY = 'zanza_access_token';
const REFRESH_TOKEN_KEY = 'zanza_refresh_token';
// Token management
exports.tokenStorage = {
    async getAccessToken() {
        return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    },
    async setAccessToken(token) {
        await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
    },
    async getRefreshToken() {
        return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    },
    async setRefreshToken(token) {
        await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
    },
    async clearTokens() {
        await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
        await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    },
    async setTokens(accessToken, refreshToken) {
        await this.setAccessToken(accessToken);
        await this.setRefreshToken(refreshToken);
    },
};
// Request interceptor
exports.api.interceptors.request.use(async (config) => {
    const token = await exports.tokenStorage.getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));
// Response interceptor for token refresh
exports.api.interceptors.response.use((response) => response, async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
            const refreshToken = await exports.tokenStorage.getRefreshToken();
            if (!refreshToken) {
                throw new Error('No refresh token');
            }
            const response = await axios_1.default.post(`${API_BASE_URL}/auth/refresh`, {
                refreshToken,
            });
            const { accessToken, refreshToken: newRefreshToken } = response.data.data.tokens;
            await exports.tokenStorage.setTokens(accessToken, newRefreshToken);
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return (0, exports.api)(originalRequest);
        }
        catch (refreshError) {
            await exports.tokenStorage.clearTokens();
            return Promise.reject(refreshError);
        }
    }
    return Promise.reject(error);
});
// Auth API
exports.authApi = {
    register: (data) => exports.api.post('/auth/register', data),
    login: (data) => exports.api.post('/auth/login', data),
    refresh: (refreshToken) => exports.api.post('/auth/refresh', { refreshToken }),
    logout: () => exports.api.post('/auth/logout'),
};
// Users API
exports.usersApi = {
    getProfile: () => exports.api.get('/users/me'),
    updateProfile: (data) => exports.api.put('/users/me', data),
};
// Listings API
exports.listingsApi = {
    search: (params) => exports.api.get('/listings', { params }),
    getById: (id) => exports.api.get(`/listings/${id}`),
    create: (data) => exports.api.post('/listings', data),
    getMyListings: (params) => exports.api.get('/listings/mine', { params }),
};
// Deals API
exports.dealsApi = {
    manifestInterest: (listingId) => exports.api.post('/deals/interest', { listingId }),
    proposeTerms: (dealId, proposedAmount) => exports.api.post('/deals/terms', { dealId, proposedAmount }),
    acceptTerms: (dealId) => exports.api.post('/deals/accept', { dealId }),
    reject: (dealId, reason) => exports.api.post('/deals/reject', { dealId, reason }),
    getById: (id) => exports.api.get(`/deals/${id}`),
    getMyDeals: (params) => exports.api.get('/deals/mine', { params }),
};
// Vault API
exports.vaultApi = {
    access: (id, dealId) => exports.api.get(`/vault/${id}/access`, { params: { dealId } }),
};
//# sourceMappingURL=api.js.map