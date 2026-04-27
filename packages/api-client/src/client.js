"use strict";
// API Client for Zanzà
// Uses ky for HTTP requests
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApiClient = createApiClient;
const ky_1 = __importDefault(require("ky"));
/**
 * Create a configured API client
 */
function createApiClient(config) {
    const client = ky_1.default.create({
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
    const json = async (response) => {
        const data = await response.json();
        return data;
    };
    return {
        auth: {
            login: async (email, password) => json(await client.post('v1/auth/login', { json: { email, password } })),
            register: async (data) => json(await client.post('v1/auth/register', { json: data })),
            logout: async () => {
                await client.post('v1/auth/logout');
            },
            refresh: async (refreshToken) => json(await client.post('v1/auth/refresh', { json: { refreshToken } })),
            forgotPassword: async (email) => {
                await client.post('v1/auth/forgot-password', { json: { email } });
            },
            resetPassword: async (token, password) => {
                await client.post('v1/auth/reset-password', { json: { token, password } });
            },
        },
        users: {
            me: async () => json(await client.get('v1/users/me')),
            updateProfile: async (data) => json(await client.patch('v1/users/me', { json: data })),
            getById: async (id) => json(await client.get(`v1/users/${id}`)),
        },
        listings: {
            search: async (params) => json(await client.get('v1/listings', { searchParams: params })),
            getById: async (id) => json(await client.get(`v1/listings/${id}`)),
            create: async (data) => json(await client.post('v1/listings', { json: data })),
            update: async (id, data) => json(await client.patch(`v1/listings/${id}`, { json: data })),
            delete: async (id) => {
                await client.delete(`v1/listings/${id}`);
            },
            publish: async (id) => json(await client.post(`v1/listings/${id}/publish`)),
            myListings: async (params) => json(await client.get('v1/listings/me', { searchParams: params })),
        },
        deals: {
            manifestInterest: async (listingId, message) => json(await client.post('v1/deals', { json: { listingId, message } })),
            getById: async (id) => json(await client.get(`v1/deals/${id}`)),
            proposeTerms: async (id, amount, message) => json(await client.post(`v1/deals/${id}/propose`, { json: { proposedAmount: amount, message } })),
            acceptTerms: async (id) => json(await client.post(`v1/deals/${id}/accept`)),
            rejectDeal: async (id, reason) => json(await client.post(`v1/deals/${id}/reject`, { json: { reason } })),
            myDeals: async (params) => json(await client.get('v1/deals/me', { searchParams: params })),
            submitOutcome: async (id, description) => json(await client.post(`v1/deals/${id}/outcome`, { json: { evidenceDescription: description } })),
            confirmOutcome: async (id, confirmed, reason) => json(await client.post(`v1/deals/${id}/confirm`, { json: { confirmed, contestReason: reason } })),
        },
        vault: {
            getPayload: async (dealId) => json(await client.get(`v1/vault/deal/${dealId}`)),
        },
        reviews: {
            submit: async (dealId, rating, text) => json(await client.post('v1/reviews', { json: { dealId, rating, text } })),
            getForUser: async (userId) => json(await client.get(`v1/reviews/user/${userId}`)),
        },
        disputes: {
            open: async (dealId, category, reason) => json(await client.post('v1/disputes', { json: { dealId, category, reasonText: reason } })),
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
//# sourceMappingURL=client.js.map