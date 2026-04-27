"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ListingDetailScreen;
const react_native_1 = require("react-native");
const expo_router_1 = require("expo-router");
const react_query_1 = require("@tanstack/react-query");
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
function ListingDetailScreen() {
    const { id } = (0, expo_router_1.useLocalSearchParams)();
    const router = (0, expo_router_1.useRouter)();
    const queryClient = (0, react_query_1.useQueryClient)();
    const { data, isLoading, error } = (0, react_query_1.useQuery)({
        queryKey: ['listing', id],
        queryFn: () => api_1.listingsApi.getById(id),
        enabled: !!id,
    });
    const listing = data?.data?.data;
    const interestMutation = (0, react_query_1.useMutation)({
        mutationFn: () => api_1.dealsApi.manifestInterest(id),
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['listing', id] });
            react_native_1.Alert.alert('Successo', 'Interesse manifestato con successo!', [
                {
                    text: 'Vai al deal',
                    onPress: () => router.push(`/deal/${response.data.data.id}`),
                },
                { text: 'OK' },
            ]);
        },
        onError: (error) => {
            react_native_1.Alert.alert('Errore', error.response?.data?.error?.message || "Errore nella manifestazione d'interesse");
        },
    });
    if (isLoading) {
        return (<react_native_1.View style={styles.loadingContainer}>
        <react_native_1.ActivityIndicator size="large" color="#F97316"/>
      </react_native_1.View>);
    }
    if (error || !listing) {
        return (<react_native_1.View style={styles.errorContainer}>
        <vector_icons_1.Ionicons name="alert-circle-outline" size={48} color="#DC2626"/>
        <react_native_1.Text style={styles.errorText}>Listing non trovato</react_native_1.Text>
      </react_native_1.View>);
    }
    return (<react_native_1.View style={styles.container}>
      <react_native_1.ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <react_native_1.View style={styles.header}>
          <react_native_1.View style={styles.headerTop}>
            <react_native_1.View style={styles.verticalBadge}>
              <react_native_1.Text style={styles.verticalText}>
                {verticalLabels[listing.verticalCode] || listing.verticalCode}
              </react_native_1.Text>
            </react_native_1.View>
            {listing.hasVault && (<react_native_1.View style={styles.vaultBadge}>
                <vector_icons_1.Ionicons name="shield-checkmark" size={14} color="#0EA5E9"/>
                <react_native_1.Text style={styles.vaultText}>Vault sicuro</react_native_1.Text>
              </react_native_1.View>)}
          </react_native_1.View>
          <react_native_1.Text style={styles.title}>{listing.title}</react_native_1.Text>
          <react_native_1.Text style={styles.date}>
            Pubblicato il {(0, date_fns_1.format)(new Date(listing.createdAt), 'dd MMMM yyyy', { locale: locale_1.it })}
          </react_native_1.Text>
        </react_native_1.View>

        {/* Price */}
        <react_native_1.View style={styles.priceCard}>
          <react_native_1.Text style={styles.priceLabel}>Prezzo richiesto</react_native_1.Text>
          <react_native_1.View style={styles.priceRow}>
            <react_native_1.Text style={styles.priceValue}>€{listing.priceValue}</react_native_1.Text>
            {listing.priceMode === 'NEGOTIABLE' && (<react_native_1.View style={styles.negotiableBadge}>
                <react_native_1.Text style={styles.negotiableText}>Trattabile</react_native_1.Text>
              </react_native_1.View>)}
          </react_native_1.View>
        </react_native_1.View>

        {/* Description */}
        {listing.description && (<react_native_1.View style={styles.section}>
            <react_native_1.Text style={styles.sectionTitle}>Descrizione</react_native_1.Text>
            <react_native_1.Text style={styles.description}>{listing.description}</react_native_1.Text>
          </react_native_1.View>)}

        {/* Stats */}
        <react_native_1.View style={styles.statsRow}>
          <react_native_1.View style={styles.statItem}>
            <vector_icons_1.Ionicons name="eye-outline" size={20} color="#6B7280"/>
            <react_native_1.Text style={styles.statValue}>{listing.viewCount}</react_native_1.Text>
            <react_native_1.Text style={styles.statLabel}>Visualizzazioni</react_native_1.Text>
          </react_native_1.View>
          <react_native_1.View style={styles.statDivider}/>
          <react_native_1.View style={styles.statItem}>
            <vector_icons_1.Ionicons name="chatbubble-outline" size={20} color="#6B7280"/>
            <react_native_1.Text style={styles.statValue}>{listing.dealCount || 0}</react_native_1.Text>
            <react_native_1.Text style={styles.statLabel}>Deal attivi</react_native_1.Text>
          </react_native_1.View>
        </react_native_1.View>

        {/* Seller info placeholder */}
        <react_native_1.View style={styles.section}>
          <react_native_1.Text style={styles.sectionTitle}>Venditore</react_native_1.Text>
          <react_native_1.View style={styles.sellerCard}>
            <react_native_1.View style={styles.sellerAvatar}>
              <vector_icons_1.Ionicons name="person" size={24} color="#F97316"/>
            </react_native_1.View>
            <react_native_1.View style={styles.sellerInfo}>
              <react_native_1.Text style={styles.sellerName}>Scout verificato</react_native_1.Text>
              <react_native_1.View style={styles.sellerMeta}>
                <vector_icons_1.Ionicons name="shield-checkmark" size={14} color="#059669"/>
                <react_native_1.Text style={styles.sellerMetaText}>KYC verificato</react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>
          </react_native_1.View>
        </react_native_1.View>
      </react_native_1.ScrollView>

      {/* Bottom CTA */}
      <react_native_1.View style={styles.bottomBar}>
        <react_native_1.View style={styles.bottomPrice}>
          <react_native_1.Text style={styles.bottomPriceLabel}>Prezzo</react_native_1.Text>
          <react_native_1.Text style={styles.bottomPriceValue}>€{listing.priceValue}</react_native_1.Text>
        </react_native_1.View>
        <react_native_1.TouchableOpacity style={[styles.ctaButton, interestMutation.isPending && styles.ctaButtonDisabled]} onPress={() => interestMutation.mutate()} disabled={interestMutation.isPending}>
          {interestMutation.isPending ? (<react_native_1.ActivityIndicator color="#FFFFFF"/>) : (<>
              <vector_icons_1.Ionicons name="hand-right" size={20} color="#FFFFFF"/>
              <react_native_1.Text style={styles.ctaButtonText}>Manifesta interesse</react_native_1.Text>
            </>)}
        </react_native_1.TouchableOpacity>
      </react_native_1.View>
    </react_native_1.View>);
}
const styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 16,
        color: '#DC2626',
        marginTop: 12,
    },
    scrollView: {
        flex: 1,
    },
    header: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    verticalBadge: {
        backgroundColor: '#FFF7ED',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    verticalText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#F97316',
    },
    vaultBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0F9FF',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    vaultText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#0EA5E9',
        marginLeft: 4,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 8,
    },
    date: {
        fontSize: 13,
        color: '#9CA3AF',
    },
    priceCard: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        marginTop: 8,
    },
    priceLabel: {
        fontSize: 13,
        color: '#6B7280',
        marginBottom: 4,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    priceValue: {
        fontSize: 32,
        fontWeight: '700',
        color: '#111827',
    },
    negotiableBadge: {
        backgroundColor: '#ECFDF5',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        marginLeft: 12,
    },
    negotiableText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#059669',
    },
    section: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        marginTop: 8,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 12,
    },
    description: {
        fontSize: 15,
        color: '#4B5563',
        lineHeight: 22,
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        padding: 16,
        marginTop: 8,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
        marginTop: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        backgroundColor: '#E5E7EB',
        marginHorizontal: 16,
    },
    sellerCard: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sellerAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#FFF7ED',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sellerInfo: {
        marginLeft: 12,
    },
    sellerName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#111827',
    },
    sellerMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    sellerMetaText: {
        fontSize: 12,
        color: '#059669',
        marginLeft: 4,
    },
    bottomBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    bottomPrice: {
        flex: 1,
    },
    bottomPriceLabel: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    bottomPriceValue: {
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
    },
    ctaButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F97316',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
    },
    ctaButtonDisabled: {
        opacity: 0.6,
    },
    ctaButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#FFFFFF',
    },
});
//# sourceMappingURL=%5Bid%5D.js.map