"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RootLayout;
const react_1 = require("react");
const expo_router_1 = require("expo-router");
const expo_status_bar_1 = require("expo-status-bar");
const react_query_1 = require("@tanstack/react-query");
const auth_1 = require("@/stores/auth");
const queryClient = new react_query_1.QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            retry: 1,
        },
    },
});
function RootLayout() {
    const checkAuth = (0, auth_1.useAuthStore)((state) => state.checkAuth);
    (0, react_1.useEffect)(() => {
        checkAuth();
    }, []);
    return (<react_query_1.QueryClientProvider client={queryClient}>
      <expo_status_bar_1.StatusBar style="dark"/>
      <expo_router_1.Stack screenOptions={{
            headerStyle: {
                backgroundColor: '#F97316',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
                fontWeight: 'bold',
            },
        }}>
        <expo_router_1.Stack.Screen name="(tabs)" options={{ headerShown: false }}/>
        <expo_router_1.Stack.Screen name="(auth)" options={{ headerShown: false }}/>
        <expo_router_1.Stack.Screen name="listing/[id]" options={{
            title: 'Dettaglio Listing',
        }}/>
        <expo_router_1.Stack.Screen name="deal/[id]" options={{
            title: 'Dettaglio Deal',
        }}/>
        <expo_router_1.Stack.Screen name="vault/[dealId]" options={{
            title: 'Vault Sicuro',
        }}/>
      </expo_router_1.Stack>
    </react_query_1.QueryClientProvider>);
}
//# sourceMappingURL=_layout.js.map