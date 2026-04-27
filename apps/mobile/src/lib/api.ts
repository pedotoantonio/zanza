import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token storage keys
const ACCESS_TOKEN_KEY = 'zanza_access_token';
const REFRESH_TOKEN_KEY = 'zanza_refresh_token';

// Token management
export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },
  async setAccessToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
  },
  async getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  },
  async setRefreshToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
  },
  async clearTokens(): Promise<void> {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    await this.setAccessToken(accessToken);
    await this.setRefreshToken(refreshToken);
  },
};

// Request interceptor
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await tokenStorage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await tokenStorage.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data.data.tokens;
        await tokenStorage.setTokens(accessToken, newRefreshToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        await tokenStorage.clearTokens();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

// Auth API
export const authApi = {
  register: (data: { email: string; password: string; phone?: string }) =>
    api.post<ApiResponse<{ user: any; tokens: any }>>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<{ user: any; tokens: any }>>('/auth/login', data),

  refresh: (refreshToken: string) =>
    api.post<ApiResponse<{ tokens: any }>>('/auth/refresh', { refreshToken }),

  logout: () => api.post('/auth/logout'),
};

// Users API
export const usersApi = {
  getProfile: () => api.get<ApiResponse<any>>('/users/me'),
  updateProfile: (data: { phone?: string; locale?: string }) =>
    api.put<ApiResponse<any>>('/users/me', data),
};

// Listings API
export const listingsApi = {
  search: (params: {
    q?: string;
    verticalCode?: string;
    priceMin?: number;
    priceMax?: number;
    page?: number;
    limit?: number;
  }) => api.get<ApiResponse<any[]>>('/listings', { params }),

  getById: (id: string) => api.get<ApiResponse<any>>(`/listings/${id}`),

  create: (data: any) => api.post<ApiResponse<any>>('/listings', data),

  getMyListings: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get<ApiResponse<any[]>>('/listings/mine', { params }),
};

// Deals API
export const dealsApi = {
  manifestInterest: (listingId: string) =>
    api.post<ApiResponse<any>>('/deals/interest', { listingId }),

  proposeTerms: (dealId: string, proposedAmount: number) =>
    api.post<ApiResponse<any>>('/deals/terms', { dealId, proposedAmount }),

  acceptTerms: (dealId: string) => api.post<ApiResponse<any>>('/deals/accept', { dealId }),

  reject: (dealId: string, reason: string) =>
    api.post<ApiResponse<any>>('/deals/reject', { dealId, reason }),

  getById: (id: string) => api.get<ApiResponse<any>>(`/deals/${id}`),

  getMyDeals: (params?: { role?: 'scout' | 'skilled'; status?: string; page?: number; limit?: number }) =>
    api.get<ApiResponse<any[]>>('/deals/mine', { params }),
};

// Vault API
export const vaultApi = {
  access: (id: string, dealId: string) =>
    api.get<ApiResponse<any>>(`/vault/${id}/access`, { params: { dealId } }),
};
