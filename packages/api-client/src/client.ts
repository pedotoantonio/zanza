// API Client for Zanzà
// Uses ky for HTTP requests

import ky, { type KyInstance, type Options } from 'ky';

export interface ApiClientConfig {
  baseUrl: string;
  getAccessToken?: () => string | null;
  onUnauthorized?: () => void;
}

export interface ApiClient {
  // Auth
  auth: {
    login: (email: string, password: string) => Promise<AuthResponse>;
    register: (data: RegisterData) => Promise<AuthResponse>;
    logout: () => Promise<void>;
    refresh: (refreshToken: string) => Promise<AuthResponse>;
    forgotPassword: (email: string) => Promise<void>;
    resetPassword: (token: string, password: string) => Promise<void>;
  };

  // Users
  users: {
    me: () => Promise<User>;
    updateProfile: (data: UpdateProfileData) => Promise<User>;
    getById: (id: string) => Promise<User>;
  };

  // Listings
  listings: {
    search: (params: SearchParams) => Promise<PaginatedResponse<Listing>>;
    getById: (id: string) => Promise<Listing>;
    create: (data: CreateListingData) => Promise<Listing>;
    update: (id: string, data: UpdateListingData) => Promise<Listing>;
    delete: (id: string) => Promise<void>;
    publish: (id: string) => Promise<Listing>;
    myListings: (params?: PaginationParams) => Promise<PaginatedResponse<Listing>>;
  };

  // Deals
  deals: {
    manifestInterest: (listingId: string, message?: string) => Promise<Deal>;
    getById: (id: string) => Promise<Deal>;
    proposeTerms: (id: string, amount: number, message?: string) => Promise<Deal>;
    acceptTerms: (id: string) => Promise<Deal>;
    rejectDeal: (id: string, reason: string) => Promise<Deal>;
    myDeals: (params?: PaginationParams) => Promise<PaginatedResponse<Deal>>;
    submitOutcome: (id: string, description: string) => Promise<Deal>;
    confirmOutcome: (id: string, confirmed: boolean, reason?: string) => Promise<Deal>;
  };

  // Vault
  vault: {
    getPayload: (dealId: string) => Promise<VaultPayload>;
  };

  // Reviews
  reviews: {
    submit: (dealId: string, rating: number, text: string) => Promise<Review>;
    getForUser: (userId: string) => Promise<PaginatedResponse<Review>>;
  };

  // Disputes
  disputes: {
    open: (dealId: string, category: string, reason: string) => Promise<Dispute>;
    getById: (id: string) => Promise<Dispute>;
    submitEvidence: (id: string, file: File, description: string) => Promise<void>;
  };

  // Raw client for custom requests
  raw: KyInstance;
}

// Type definitions
interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

interface RegisterData {
  email: string;
  password: string;
  phone?: string;
  locale?: 'it' | 'en';
}

interface User {
  id: string;
  email: string;
  phone?: string;
  kycLevel: string;
  status: string;
  createdAt: string;
}

interface UpdateProfileData {
  phone?: string;
  locale?: 'it' | 'en';
}

interface Listing {
  id: string;
  title: string;
  verticalCode: string;
  priceMode: string;
  priceValue: number;
  status: string;
  publicMetadata: Record<string, unknown>;
  createdAt: string;
}

interface CreateListingData {
  verticalCode: string;
  title: string;
  publicMetadata: Record<string, unknown>;
  priceMode: string;
  priceValue: number;
}

interface UpdateListingData extends Partial<CreateListingData> {}

interface Deal {
  id: string;
  listingId: string;
  status: string;
  agreedAmount?: number;
  createdAt: string;
}

interface VaultPayload {
  content: Record<string, unknown>;
  attachments?: Array<{ filename: string; url: string }>;
}

interface Review {
  id: string;
  dealId: string;
  rating: number;
  text: string;
  createdAt: string;
}

interface Dispute {
  id: string;
  dealId: string;
  status: string;
  category: string;
  reasonText: string;
}

interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface SearchParams extends PaginationParams {
  q?: string;
  verticalCode?: string;
  priceMin?: number;
  priceMax?: number;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

/**
 * Create a configured API client
 */
export function createApiClient(config: ApiClientConfig): ApiClient {
  const client = ky.create({
    prefixUrl: config.baseUrl,
    hooks: {
      beforeRequest: [
        (request) => {
          const token = config.getAccessToken?.();
          if (token) {
            request.headers.set('Authorization', `Bearer ${token}`);
          }
        },
      ],
      afterResponse: [
        async (request, options, response) => {
          if (response.status === 401) {
            config.onUnauthorized?.();
          }
          return response;
        },
      ],
    },
  });

  const json = async <T>(response: Response): Promise<T> => {
    const data = await response.json();
    return data as T;
  };

  return {
    auth: {
      login: async (email, password) =>
        json(await client.post('v1/auth/login', { json: { email, password } })),
      register: async (data) =>
        json(await client.post('v1/auth/register', { json: data })),
      logout: async () => {
        await client.post('v1/auth/logout');
      },
      refresh: async (refreshToken) =>
        json(await client.post('v1/auth/refresh', { json: { refreshToken } })),
      forgotPassword: async (email) => {
        await client.post('v1/auth/forgot-password', { json: { email } });
      },
      resetPassword: async (token, password) => {
        await client.post('v1/auth/reset-password', { json: { token, password } });
      },
    },

    users: {
      me: async () => json(await client.get('v1/users/me')),
      updateProfile: async (data) =>
        json(await client.patch('v1/users/me', { json: data })),
      getById: async (id) => json(await client.get(`v1/users/${id}`)),
    },

    listings: {
      search: async (params) =>
        json(await client.get('v1/listings', { searchParams: params as Record<string, string> })),
      getById: async (id) => json(await client.get(`v1/listings/${id}`)),
      create: async (data) =>
        json(await client.post('v1/listings', { json: data })),
      update: async (id, data) =>
        json(await client.patch(`v1/listings/${id}`, { json: data })),
      delete: async (id) => {
        await client.delete(`v1/listings/${id}`);
      },
      publish: async (id) =>
        json(await client.post(`v1/listings/${id}/publish`)),
      myListings: async (params) =>
        json(await client.get('v1/listings/me', { searchParams: params as Record<string, string> })),
    },

    deals: {
      manifestInterest: async (listingId, message) =>
        json(await client.post('v1/deals', { json: { listingId, message } })),
      getById: async (id) => json(await client.get(`v1/deals/${id}`)),
      proposeTerms: async (id, amount, message) =>
        json(await client.post(`v1/deals/${id}/propose`, { json: { proposedAmount: amount, message } })),
      acceptTerms: async (id) =>
        json(await client.post(`v1/deals/${id}/accept`)),
      rejectDeal: async (id, reason) =>
        json(await client.post(`v1/deals/${id}/reject`, { json: { reason } })),
      myDeals: async (params) =>
        json(await client.get('v1/deals/me', { searchParams: params as Record<string, string> })),
      submitOutcome: async (id, description) =>
        json(await client.post(`v1/deals/${id}/outcome`, { json: { evidenceDescription: description } })),
      confirmOutcome: async (id, confirmed, reason) =>
        json(await client.post(`v1/deals/${id}/confirm`, { json: { confirmed, contestReason: reason } })),
    },

    vault: {
      getPayload: async (dealId) =>
        json(await client.get(`v1/vault/deal/${dealId}`)),
    },

    reviews: {
      submit: async (dealId, rating, text) =>
        json(await client.post('v1/reviews', { json: { dealId, rating, text } })),
      getForUser: async (userId) =>
        json(await client.get(`v1/reviews/user/${userId}`)),
    },

    disputes: {
      open: async (dealId, category, reason) =>
        json(await client.post('v1/disputes', { json: { dealId, category, reasonText: reason } })),
      getById: async (id) => json(await client.get(`v1/disputes/${id}`)),
      submitEvidence: async (id, file, description) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('description', description);
        await client.post(`v1/disputes/${id}/evidence`, { body: formData });
      },
    },

    raw: client,
  };
}
