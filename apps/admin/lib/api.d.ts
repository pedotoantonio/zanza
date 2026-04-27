export declare const api: import("axios").AxiosInstance;
export declare const adminApi: {
    login: (data: {
        email: string;
        password: string;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getStats: () => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getUsers: (params?: {
        page?: number;
        limit?: number;
        kycLevel?: string;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getUserById: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    updateUserKyc: (id: string, kycLevel: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getListings: (params?: {
        page?: number;
        limit?: number;
        status?: string;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getListingById: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    updateListingStatus: (id: string, status: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getDeals: (params?: {
        page?: number;
        limit?: number;
        status?: string;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getDealById: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    resolveDeal: (id: string, resolution: {
        winner: "scout" | "skilled";
        reason: string;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getDisputes: (params?: {
        page?: number;
        limit?: number;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    resolveDispute: (id: string, data: {
        resolution: string;
        notes?: string;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
//# sourceMappingURL=api.d.ts.map