"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = DealsScreen;
const react_1 = require("react");
const react_native_1 = require("react-native");
const react_query_1 = require("@tanstack/react-query");
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const api_1 = require("@/lib/api");
const date_fns_1 = require("date-fns");
const locale_1 = require("date-fns/locale");
const statusLabels = {
    INTEREST_MANIFESTED: { label: 'Interesse', color: '#1D4ED8', bgColor: '#DBEAFE' },
    TERMS_PROPOSED: { label: 'Termini proposti', color: '#B45309', bgColor: '#FEF3C7' },
    TERMS_ACCEPTED: { label: 'Accettato', color: '#059669', bgColor: '#D1FAE5' },
    ESCROWED: { label: 'In escrow', color: '#7C3AED', bgColor: '#EDE9FE' },
    OUTCOME_PENDING: { label: 'Esito pendente', color: '#EA580C', bgColor: '#FFEDD5' },
    OUTCOME_CONFIRMED: { label: 'Confermato', color: '#059669', bgColor: '#D1FAE5' },
    COMPLETED: { label: 'Completato', color: '#059669', bgColor: '#D1FAE5' },
    DISPUTED: { label: 'Contestato', color: '#DC2626', bgColor: '#FEE2E2' },
    REJECTED: { label: 'Rifiutato', color: '#6B7280', bgColor: '#F3F4F6' },
};
function DealsScreen() {
    const router = (0, expo_router_1.useRouter)();
    const [roleFilter, setRoleFilter] = (0, react_1.useState)('all');
    const { data, isLoading, refetch, isRefetching } = (0, react_query_1.useQuery)({
        queryKey: ['myDeals', roleFilter],
        queryFn: () => api_1.dealsApi.getMyDeals({
            role: roleFilter === 'all' ? undefined : roleFilter,
            limit: 50,
        }),
    });
    const deals = data?.data?.data || [];
    const renderDeal = ({ item }) => {
        const status = statusLabels[item.status] || {
            label: item.status,
            color: '#6B7280',
            bgColor: '#F3F4F6',
        };
        return (<react_native_1.TouchableOpacity style={styles.dealCard} onPress={() => router.push(`/deal/${item.id}`)} activeOpacity={0.7}>
        <react_native_1.View style={styles.cardHeader}>
          <react_native_1.View style={[styles.statusBadge, { backgroundColor: status.bgColor }]}>
            <react_native_1.Text style={[styles.statusText, { color: status.color }]}>{status.label}</react_native_1.Text>
          </react_native_1.View>
          <react_native_1.Text style={styles.verticalCode}>{item.listing?.verticalCode}</react_native_1.Text>
        </react_native_1.View>

        <react_native_1.Text style={styles.dealTitle} numberOfLines={2}>
          {item.listing?.title || 'Listing'}
        </react_native_1.Text>

        <react_native_1.View style={styles.cardFooter}>
          {item.agreedAmount ? (<react_native_1.Text style={styles.amount}>€{item.agreedAmount}</react_native_1.Text>) : (<react_native_1.View />)}
          <react_native_1.View style={styles.timeContainer}>
            <vector_icons_1.Ionicons name="time-outline" size={14} color="#9CA3AF"/>
            <react_native_1.Text style={styles.timeText}>
              {(0, date_fns_1.formatDistanceToNow)(new Date(item.updatedAt), {
                addSuffix: true,
                locale: locale_1.it,
            })}
            </react_native_1.Text>
          </react_native_1.View>
        </react_native_1.View>
      </react_native_1.TouchableOpacity>);
    };
    return (<react_native_1.View style={styles.container}>
      {/* Role Filter */}
      <react_native_1.View style={styles.filterContainer}>
        {['all', 'scout', 'skilled'].map((role) => (<react_native_1.TouchableOpacity key={role} style={[styles.filterButton, roleFilter === role && styles.filterButtonActive]} onPress={() => setRoleFilter(role)}>
            <react_native_1.Text style={[
                styles.filterButtonText,
                roleFilter === role && styles.filterButtonTextActive,
            ]}>
              {role === 'all' ? 'Tutti' : role === 'scout' ? 'Come Scout' : 'Come Skilled'}
            </react_native_1.Text>
          </react_native_1.TouchableOpacity>))}
      </react_native_1.View>

      {/* Deals List */}
      {isLoading ? (<react_native_1.View style={styles.loadingContainer}>
          <react_native_1.ActivityIndicator size="large" color="#F97316"/>
        </react_native_1.View>) : (<react_native_1.FlatList data={deals} renderItem={renderDeal} keyExtractor={(item) => item.id} contentContainerStyle={styles.listContainer} refreshControl={<react_native_1.RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#F97316"/>} ListEmptyComponent={<react_native_1.View style={styles.emptyContainer}>
              <vector_icons_1.Ionicons name="briefcase-outline" size={48} color="#9CA3AF"/>
              <react_native_1.Text style={styles.emptyText}>Nessun deal trovato</react_native_1.Text>
              <react_native_1.TouchableOpacity style={styles.exploreButton} onPress={() => router.push('/(tabs)')}>
                <react_native_1.Text style={styles.exploreButtonText}>Esplora i listing</react_native_1.Text>
                <vector_icons_1.Ionicons name="arrow-forward" size={16} color="#F97316"/>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>}/>)}
    </react_native_1.View>);
}
const styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    filterContainer: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        gap: 8,
    },
    filterButton: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 12,
        backgroundColor: '#F3F4F6',
        borderRadius: 8,
        alignItems: 'center',
    },
    filterButtonActive: {
        backgroundColor: '#F97316',
    },
    filterButtonText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#4B5563',
    },
    filterButtonTextActive: {
        color: '#FFFFFF',
    },
    listContainer: {
        padding: 16,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dealCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '500',
    },
    verticalCode: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    dealTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 12,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    amount: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
    },
    timeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    timeText: {
        fontSize: 12,
        color: '#9CA3AF',
        marginLeft: 4,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 48,
    },
    emptyText: {
        fontSize: 16,
        color: '#6B7280',
        marginTop: 12,
        marginBottom: 16,
    },
    exploreButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    exploreButtonText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#F97316',
    },
});
//# sourceMappingURL=deals.js.map