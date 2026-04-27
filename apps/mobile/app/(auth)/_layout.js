"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AuthLayout;
const expo_router_1 = require("expo-router");
const auth_1 = require("@/stores/auth");
function AuthLayout() {
    const { isAuthenticated, isLoading } = (0, auth_1.useAuthStore)();
    if (isLoading) {
        return null;
    }
    if (isAuthenticated) {
        return <expo_router_1.Redirect href="/(tabs)"/>;
    }
    return (<expo_router_1.Stack screenOptions={{
            headerShown: false,
        }}/>);
}
//# sourceMappingURL=_layout.js.map