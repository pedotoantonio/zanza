export declare const api: import("axios").AxiosInstance;
export declare const tokenStorage: {
    getAccessToken(): Promise<string | null>;
    setAccessToken(token: string): Promise<void>;
    getRefreshToken(): Promise<string | null>;
    setRefreshToken(token: string): Promise<void>;
    clearTokens(): Promise<void>;
    setTokens(accessToken: string, refreshToken: string): Promise<void>;
};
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
export declare const authApi: {
    register: (data: {
        email: string;
        password: string;
        phone?: string;
    }) => Promise<import("axios").AxiosResponse<ApiResponse<{
        user: any;
        tokens: any;
    }>, any, {}>>;
    login: (data: {
        email: string;
        password: string;
    }) => Promise<import("axios").AxiosResponse<ApiResponse<{
        user: any;
        tokens: any;
    }>, any, {}>>;
    refresh: (refreshToken: string) => Promise<import("axios").AxiosResponse<ApiResponse<{
        tokens: any;
    }>, any, {}>>;
    logout: () => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const usersApi: {
    getProfile: () => Promise<import("axios").AxiosResponse<ApiResponse<any>, any, {}>>;
    updateProfile: (data: {
        phone?: string;
        locale?: string;
    }) => Promise<import("axios").AxiosResponse<ApiResponse<any>, any, {}>>;
};
export declare const listingsApi: {
    search: (params: {
        q?: string;
        verticalCode?: string;
        priceMin?: number;
        priceMax?: number;
        page?: number;
        limit?: number;
    }) => Promise<import("axios").AxiosResponse<ApiResponse<any[]>, any, {}>>;
    getById: (id: string) => Promise<import("axios").AxiosResponse<ApiResponse<any>, any, {}>>;
    create: (data: any) => Promise<import("axios").AxiosResponse<ApiResponse<any>, any, {}>>;
    getMyListings: (params?: {
        status?: string;
        page?: number;
        limit?: number;
    }) => Promise<import("axios").AxiosResponse<ApiResponse<any[]>, any, {}>>;
};
export declare const dealsApi: {
    manifestInterest: (listingId: string) => Promise<import("axios").AxiosResponse<ApiResponse<any>, any, {}>>;
    proposeTerms: (dealId: string, proposedAmount: number) => Promise<import("axios").AxiosResponse<ApiResponse<any>, any, {}>>;
    acceptTerms: (dealId: string) => Promise<import("axios").AxiosResponse<ApiResponse<any>, any, {}>>;
    reject: (dealId: string, reason: string) => Promise<import("axios").AxiosResponse<ApiResponse<any>, any, {}>>;
    getById: (id: string) => Promise<import("axios").AxiosResponse<ApiResponse<any>, any, {}>>;
    getMyDeals: (params?: {
        role?: "scout" | "skilled";
        status?: string;
        page?: number;
        limit?: number;
    }) => Promise<import("axios").AxiosResponse<ApiResponse<any[]>, any, {}>>;
};
export declare const vaultApi: {
    access: (id: string, dealId: string) => Promise<import("axios").AxiosResponse<ApiResponse<any>, any, {}>>;
};
//# sourceMappingURL=api.d.ts.map