"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ExploreScreen;
const react_1 = require("react");
const react_native_1 = require("react-native");
const react_query_1 = require("@tanstack/react-query");
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const api_1 = require("@/lib/api");
const date_fns_1 = require("date-fns");
const locale_1 = require("date-fns/locale");
const verticalLabels = {
    REAL_ESTATE: 'Immobiliare',
    VEHICLES: 'Veicoli',
    RECRUITING: 'Recruiting',
    CONTACTS: 'Contatti',
    COLLECTIBLES: 'Collezionismo',
};
function ExploreScreen() {
    const router = (0, expo_router_1.useRouter)();
    const [searchQuery, setSearchQuery] = (0, react_1.useState)('');
    const [selectedVertical, setSelectedVertical] = (0, react_1.useState)('');
    const { data, isLoading, refetch, isRefetching } = (0, react_query_1.useQuery)({
        queryKey: ['listings', { q: searchQuery, verticalCode: selectedVertical }],
        queryFn: () => api_1.listingsApi.search({
            q: searchQuery || undefined,
            verticalCode: selectedVertical || undefined,
            limit: 20,
        }),
    });
    const listings = data?.data?.data || [];
    const renderListing = ({ item }) => (<react_native_1.TouchableOpacity style={styles.listingCard} onPress={() => router.push(`/listing/${item.id}`)} activeOpacity={0.7}>
      <react_native_1.View style={styles.cardHeader}>
        <react_native_1.View style={styles.verticalBadge}>
          <react_native_1.Text style={styles.verticalText}>
            {verticalLabels[item.verticalCode] || item.verticalCode}
          </react_native_1.Text>
        </react_native_1.View>
        {item.hasVault && (<react_native_1.View style={styles.vaultBadge}>
            <vector_icons_1.Ionicons name="lock-closed" size={12} color="#059669"/>
            <react_native_1.Text style={styles.vaultText}>Vault</react_native_1.Text>
          </react_native_1.View>)}
      </react_native_1.View>

      <react_native_1.Text style={styles.listingTitle} numberOfLines={2}>
        {item.title}
      </react_native_1.Text>

      {item.description && (<react_native_1.Text style={styles.listingDescription} numberOfLines={2}>
          {item.description}
        </react_native_1.Text>)}

      <react_native_1.View style={styles.cardFooter}>
        <react_native_1.View style={styles.priceContainer}>
          <react_native_1.Text style={styles.priceValue}>€{item.priceValue}</react_native_1.Text>
          {item.priceMode === 'NEGOTIABLE' && (<react_native_1.Text style={styles.priceMode}>trattabile</react_native_1.Text>)}
        </react_native_1.View>
        <react_native_1.Text style={styles.timeAgo}>
          {(0, date_fns_1.formatDistanceToNow)(new Date(item.createdAt), {
            addSuffix: true,
            locale: locale_1.it,
        })}
        </react_native_1.Text>
      </react_native_1.View>
    </react_native_1.TouchableOpacity>);
    return (<react_native_1.View style={styles.container}>
      {/* Search Bar */}
      <react_native_1.View style={styles.searchContainer}>
        <react_native_1.View style={styles.searchInputWrapper}>
          <vector_icons_1.Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon}/>
          <react_native_1.TextInput style={styles.searchInput} placeholder="Cerca listing..." placeholderTextColor="#9CA3AF" value={searchQuery} onChangeText={setSearchQuery} onSubmitEditing={() => refetch()} returnKeyType="search"/>
        </react_native_1.View>
      </react_native_1.View>

      {/* Vertical Filters */}
      <react_native_1.View style={styles.filtersContainer}>
        <react_native_1.FlatList horizontal showsHorizontalScrollIndicator={false} data={[{ value: '', label: 'Tutti' }, ...Object.entries(verticalLabels).map(([value, label]) => ({ value, label }))]} keyExtractor={(item) => item.value} renderItem={({ item }) => (<react_native_1.TouchableOpacity style={[
                styles.filterChip,
                selectedVertical === item.value && styles.filterChipActive,
            ]} onPress={() => setSelectedVertical(item.value)}>
              <react_native_1.Text style={[
                styles.filterChipText,
                selectedVertical === item.value && styles.filterChipTextActive,
            ]}>
                {item.label}
              </react_native_1.Text>
            </react_native_1.TouchableOpacity>)}/>
      </react_native_1.View>

      {/* Listings */}
      {isLoading ? (<react_native_1.View style={styles.loadingContainer}>
          <react_native_1.ActivityIndicator size="large" color="#F97316"/>
        </react_native_1.View>) : (<react_native_1.FlatList data={listings} renderItem={renderListing} keyExtractor={(item) => item.id} contentContainerStyle={styles.listContainer} refreshControl={<react_native_1.RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#F97316"/>} ListEmptyComponent={<react_native_1.View style={styles.emptyContainer}>
              <vector_icons_1.Ionicons name="search-outline" size={48} color="#9CA3AF"/>
              <react_native_1.Text style={styles.emptyText}>Nessun listing trovato</react_native_1.Text>
            </react_native_1.View>}/>)}
    </react_native_1.View>);
}
const styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    searchContainer: {
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    searchInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        paddingHorizontal: 12,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        height: 44,
        fontSize: 16,
        color: '#111827',
    },
    filtersContainer: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#F3F4F6',
        borderRadius: 20,
        marginRight: 8,
    },
    filterChipActive: {
        backgroundColor: '#F97316',
    },
    filterChipText: {
        fontSize: 14,
        color: '#4B5563',
        fontWeight: '500',
    },
    filterChipTextActive: {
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
    listingCard: {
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
    verticalBadge: {
        backgroundColor: '#FFF7ED',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    verticalText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#F97316',
    },
    vaultBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ECFDF5',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    vaultText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#059669',
        marginLeft: 4,
    },
    listingTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 4,
    },
    listingDescription: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 12,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    priceValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
    },
    priceMode: {
        fontSize: 12,
        color: '#6B7280',
        marginLeft: 4,
    },
    timeAgo: {
        fontSize: 12,
        color: '#9CA3AF',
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
    },
});
//# sourceMappingURL=index.js.map