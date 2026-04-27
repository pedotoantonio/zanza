import { type KyInstance } from 'ky';
export interface ApiClientConfig {
    baseUrl: string;
    getAccessToken?: () => string | null;
    onUnauthorized?: () => void;
}
export interface ApiClient {
    auth: {
        login: (email: string, password: string) => Promise<AuthResponse>;
        register: (data: RegisterData) => Promise<AuthResponse>;
        logout: () => Promise<void>;
        refresh: (refreshToken: string) => Promise<AuthResponse>;
        forgotPassword: (email: string) => Promise<void>;
        resetPassword: (token: string, password: string) => Promise<void>;
    };
    users: {
        me: () => Promise<User>;
        updateProfile: (data: UpdateProfileData) => Promise<User>;
        getById: (id: string) => Promise<User>;
    };
    listings: {
        search: (params: SearchParams) => Promise<PaginatedResponse<Listing>>;
        getById: (id: string) => Promise<Listing>;
        create: (data: CreateListingData) => Promise<Listing>;
        update: (id: string, data: UpdateListingData) => Promise<Listing>;
        delete: (id: string) => Promise<void>;
        publish: (id: string) => Promise<Listing>;
        myListings: (params?: PaginationParams) => Promise<PaginatedResponse<Listing>>;
    };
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
    vault: {
        getPayload: (dealId: string) => Promise<VaultPayload>;
    };
    reviews: {
        submit: (dealId: string, rating: number, text: string) => Promise<Review>;
        getForUser: (userId: string) => Promise<PaginatedResponse<Review>>;
    };
    disputes: {
        open: (dealId: string, category: string, reason: string) => Promise<Dispute>;
        getById: (id: string) => Promise<Dispute>;
        submitEvidence: (id: string, file: File, description: string) => Promise<void>;
    };
    raw: KyInstance;
}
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
interface UpdateListingData extends Partial<CreateListingData> {
}
interface Deal {
    id: string;
    listingId: string;
    status: string;
    agreedAmount?: number;
    createdAt: string;
}
interface VaultPayload {
    content: Record<string, unknown>;
    attachments?: Array<{
        filename: string;
        url: string;
    }>;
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
export declare function createApiClient(config: ApiClientConfig): ApiClient;
export {};
//# sourceMappingURL=client.d.ts.map