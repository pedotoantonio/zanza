"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = TabsLayout;
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const auth_1 = require("@/stores/auth");
function TabsLayout() {
    const { isAuthenticated, isLoading } = (0, auth_1.useAuthStore)();
    if (isLoading) {
        return null; // Or a loading screen
    }
    if (!isAuthenticated) {
        return <expo_router_1.Redirect href="/(auth)/login"/>;
    }
    return (<expo_router_1.Tabs screenOptions={{
            tabBarActiveTintColor: '#F97316',
            tabBarInactiveTintColor: '#9CA3AF',
            tabBarStyle: {
                backgroundColor: '#FFFFFF',
                borderTopColor: '#E5E7EB',
            },
            headerStyle: {
                backgroundColor: '#F97316',
            },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: {
                fontWeight: 'bold',
            },
        }}>
      <expo_router_1.Tabs.Screen name="index" options={{
            title: 'Esplora',
            tabBarIcon: ({ color, size }) => (<vector_icons_1.Ionicons name="search" size={size} color={color}/>),
        }}/>
      <expo_router_1.Tabs.Screen name="deals" options={{
            title: 'I miei Deal',
            tabBarIcon: ({ color, size }) => (<vector_icons_1.Ionicons name="briefcase" size={size} color={color}/>),
        }}/>
      <expo_router_1.Tabs.Screen name="create" options={{
            title: 'Pubblica',
            tabBarIcon: ({ color, size }) => (<vector_icons_1.Ionicons name="add-circle" size={size} color={color}/>),
        }}/>
      <expo_router_1.Tabs.Screen name="profile" options={{
            title: 'Profilo',
            tabBarIcon: ({ color, size }) => (<vector_icons_1.Ionicons name="person" size={size} color={color}/>),
        }}/>
    </expo_router_1.Tabs>);
}
//# sourceMappingURL=_layout.js.map