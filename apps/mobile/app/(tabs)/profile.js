"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ProfileScreen;
const react_native_1 = require("react-native");
const react_query_1 = require("@tanstack/react-query");
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const api_1 = require("@/lib/api");
const auth_1 = require("@/stores/auth");
const date_fns_1 = require("date-fns");
const locale_1 = require("date-fns/locale");
function ProfileScreen() {
    const router = (0, expo_router_1.useRouter)();
    const { user, logout } = (0, auth_1.useAuthStore)();
    const { data } = (0, react_query_1.useQuery)({
        queryKey: ['profile'],
        queryFn: () => api_1.usersApi.getProfile(),
    });
    const profile = data?.data?.data || user;
    const handleLogout = () => {
        react_native_1.Alert.alert('Esci', 'Sei sicuro di voler uscire?', [
            { text: 'Annulla', style: 'cancel' },
            {
                text: 'Esci',
                style: 'destructive',
                onPress: async () => {
                    await logout();
                    router.replace('/(auth)/login');
                },
            },
        ]);
    };
    return (<react_native_1.ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <react_native_1.View style={styles.header}>
        <react_native_1.View style={styles.avatarContainer}>
          <vector_icons_1.Ionicons name="person" size={40} color="#F97316"/>
        </react_native_1.View>
        <react_native_1.Text style={styles.email}>{profile?.email}</react_native_1.Text>
        <react_native_1.View style={styles.kycBadge}>
          <vector_icons_1.Ionicons name="shield-checkmark" size={14} color="#6B7280"/>
          <react_native_1.Text style={styles.kycText}>KYC: {profile?.kycLevel || 'NONE'}</react_native_1.Text>
        </react_native_1.View>
      </react_native_1.View>

      {/* Info Section */}
      <react_native_1.View style={styles.section}>
        <react_native_1.Text style={styles.sectionTitle}>Informazioni</react_native_1.Text>

        <react_native_1.View style={styles.infoCard}>
          <react_native_1.View style={styles.infoRow}>
            <react_native_1.View style={styles.infoIcon}>
              <vector_icons_1.Ionicons name="mail-outline" size={20} color="#6B7280"/>
            </react_native_1.View>
            <react_native_1.View style={styles.infoContent}>
              <react_native_1.Text style={styles.infoLabel}>Email</react_native_1.Text>
              <react_native_1.Text style={styles.infoValue}>{profile?.email}</react_native_1.Text>
            </react_native_1.View>
          </react_native_1.View>

          <react_native_1.View style={styles.divider}/>

          <react_native_1.View style={styles.infoRow}>
            <react_native_1.View style={styles.infoIcon}>
              <vector_icons_1.Ionicons name="call-outline" size={20} color="#6B7280"/>
            </react_native_1.View>
            <react_native_1.View style={styles.infoContent}>
              <react_native_1.Text style={styles.infoLabel}>Telefono</react_native_1.Text>
              <react_native_1.Text style={styles.infoValue}>
                {profile?.phone || 'Non specificato'}
              </react_native_1.Text>
            </react_native_1.View>
          </react_native_1.View>

          <react_native_1.View style={styles.divider}/>

          <react_native_1.View style={styles.infoRow}>
            <react_native_1.View style={styles.infoIcon}>
              <vector_icons_1.Ionicons name="calendar-outline" size={20} color="#6B7280"/>
            </react_native_1.View>
            <react_native_1.View style={styles.infoContent}>
              <react_native_1.Text style={styles.infoLabel}>Iscritto dal</react_native_1.Text>
              <react_native_1.Text style={styles.infoValue}>
                {profile?.createdAt
            ? (0, date_fns_1.format)(new Date(profile.createdAt), 'dd MMMM yyyy', { locale: locale_1.it })
            : 'N/A'}
              </react_native_1.Text>
            </react_native_1.View>
          </react_native_1.View>
        </react_native_1.View>
      </react_native_1.View>

      {/* Menu Section */}
      <react_native_1.View style={styles.section}>
        <react_native_1.Text style={styles.sectionTitle}>Account</react_native_1.Text>

        <react_native_1.View style={styles.menuCard}>
          <react_native_1.TouchableOpacity style={styles.menuItem}>
            <react_native_1.View style={styles.menuIcon}>
              <vector_icons_1.Ionicons name="list-outline" size={20} color="#6B7280"/>
            </react_native_1.View>
            <react_native_1.Text style={styles.menuText}>I miei listing</react_native_1.Text>
            <vector_icons_1.Ionicons name="chevron-forward" size={20} color="#9CA3AF"/>
          </react_native_1.TouchableOpacity>

          <react_native_1.View style={styles.divider}/>

          <react_native_1.TouchableOpacity style={styles.menuItem}>
            <react_native_1.View style={styles.menuIcon}>
              <vector_icons_1.Ionicons name="settings-outline" size={20} color="#6B7280"/>
            </react_native_1.View>
            <react_native_1.Text style={styles.menuText}>Impostazioni</react_native_1.Text>
            <vector_icons_1.Ionicons name="chevron-forward" size={20} color="#9CA3AF"/>
          </react_native_1.TouchableOpacity>

          <react_native_1.View style={styles.divider}/>

          <react_native_1.TouchableOpacity style={styles.menuItem}>
            <react_native_1.View style={styles.menuIcon}>
              <vector_icons_1.Ionicons name="help-circle-outline" size={20} color="#6B7280"/>
            </react_native_1.View>
            <react_native_1.Text style={styles.menuText}>Assistenza</react_native_1.Text>
            <vector_icons_1.Ionicons name="chevron-forward" size={20} color="#9CA3AF"/>
          </react_native_1.TouchableOpacity>
        </react_native_1.View>
      </react_native_1.View>

      {/* Logout */}
      <react_native_1.TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <vector_icons_1.Ionicons name="log-out-outline" size={20} color="#DC2626"/>
        <react_native_1.Text style={styles.logoutText}>Esci</react_native_1.Text>
      </react_native_1.TouchableOpacity>

      <react_native_1.Text style={styles.version}>Zanza v1.0.0</react_native_1.Text>
    </react_native_1.ScrollView>);
}
const styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        alignItems: 'center',
        paddingVertical: 32,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#FFF7ED',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    email: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 8,
    },
    kycBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    kycText: {
        fontSize: 12,
        color: '#6B7280',
        marginLeft: 4,
    },
    section: {
        padding: 16,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        overflow: 'hidden',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    infoIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoContent: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 15,
        color: '#111827',
    },
    divider: {
        height: 1,
        backgroundColor: '#E5E7EB',
        marginLeft: 68,
    },
    menuCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    menuIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    menuText: {
        flex: 1,
        fontSize: 15,
        color: '#111827',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FEE2E2',
        marginHorizontal: 16,
        marginTop: 8,
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
    },
    logoutText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#DC2626',
    },
    version: {
        fontSize: 12,
        color: '#9CA3AF',
        textAlign: 'center',
        marginVertical: 24,
    },
});
//# sourceMappingURL=profile.js.map