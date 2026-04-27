import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth';

// Use environment variable in development, relative path in production
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;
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
      } catch (refreshError) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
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

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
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
  updateIban: (iban: string) => api.put<ApiResponse<any>>('/users/me/iban', { iban }),
  getPublicProfile: (id: string) => api.get<ApiResponse<any>>(`/users/${id}`),
  getReputation: (id: string) => api.get<ApiResponse<any[]>>(`/users/${id}/reputation`),
  getReviews: (id: string, params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<any>>(`/users/${id}/reviews`, { params }),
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

  update: (id: string, data: any) => api.put<ApiResponse<any>>(`/listings/${id}`, data),

  publish: (id: string) => api.post<ApiResponse<any>>(`/listings/${id}/publish`),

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

  submitOutcome: (dealId: string, evidenceDescription: string) =>
    api.post<ApiResponse<any>>('/deals/outcome', { dealId, evidenceDescription }),

  confirmOutcome: (dealId: string, confirmed: boolean, contestReason?: string) =>
    api.post<ApiResponse<any>>('/deals/confirm', { dealId, confirmed, contestReason }),

  getById: (id: string) => api.get<ApiResponse<any>>(`/deals/${id}`),

  getMyDeals: (params?: { role?: 'scout' | 'skilled'; status?: string; page?: number; limit?: number }) =>
    api.get<ApiResponse<any[]>>('/deals/mine', { params }),
};

// Vault API
export const vaultApi = {
  create: (data: { listingId: string; content: Record<string, unknown>; attachments?: any[] }) =>
    api.post<ApiResponse<any>>('/vault', data),

  access: (id: string, dealId: string) =>
    api.get<ApiResponse<any>>(`/vault/${id}/access`, { params: { dealId } }),

  getAccessLogs: (listingId: string) =>
    api.get<ApiResponse<any[]>>(`/vault/listing/${listingId}/logs`),
};
