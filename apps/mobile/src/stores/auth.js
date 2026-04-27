"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAuthStore = void 0;
const zustand_1 = require("zustand");
const api_1 = require("@/lib/api");
exports.useAuthStore = (0, zustand_1.create)((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    setUser: (user) => set({ user }),
    setAuthenticated: (value) => set({ isAuthenticated: value }),
    setLoading: (value) => set({ isLoading: value }),
    login: async (user, accessToken, refreshToken) => {
        await api_1.tokenStorage.setTokens(accessToken, refreshToken);
        set({ user, isAuthenticated: true, isLoading: false });
    },
    logout: async () => {
        await api_1.tokenStorage.clearTokens();
        set({ user: null, isAuthenticated: false, isLoading: false });
    },
    checkAuth: async () => {
        const token = await api_1.tokenStorage.getAccessToken();
        if (token) {
            set({ isAuthenticated: true, isLoading: false });
            return true;
        }
        set({ isAuthenticated: false, isLoading: false });
        return false;
    },
}));
//# sourceMappingURL=auth.js.map