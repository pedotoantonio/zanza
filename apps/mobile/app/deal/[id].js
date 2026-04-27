"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = DealDetailScreen;
const react_native_1 = require("react-native");
const expo_router_1 = require("expo-router");
const react_query_1 = require("@tanstack/react-query");
const vector_icons_1 = require("@expo/vector-icons");
const api_1 = require("@/lib/api");
const date_fns_1 = require("date-fns");
const locale_1 = require("date-fns/locale");
const statusConfig = {
    INTEREST_MANIFESTED: { label: 'Interesse', color: '#1D4ED8', bgColor: '#DBEAFE', icon: 'hand-right' },
    TERMS_PROPOSED: { label: 'Termini proposti', color: '#B45309', bgColor: '#FEF3C7', icon: 'document-text' },
    TERMS_ACCEPTED: { label: 'Accettato', color: '#059669', bgColor: '#D1FAE5', icon: 'checkmark-circle' },
    ESCROWED: { label: 'In escrow', color: '#7C3AED', bgColor: '#EDE9FE', icon: 'lock-closed' },
    OUTCOME_PENDING: { label: 'Esito pendente', color: '#EA580C', bgColor: '#FFEDD5', icon: 'hourglass' },
    OUTCOME_CONFIRMED: { label: 'Confermato', color: '#059669', bgColor: '#D1FAE5', icon: 'checkmark-done' },
    COMPLETED: { label: 'Completato', color: '#059669', bgColor: '#D1FAE5', icon: 'trophy' },
    DISPUTED: { label: 'Contestato', color: '#DC2626', bgColor: '#FEE2E2', icon: 'alert-circle' },
    REJECTED: { label: 'Rifiutato', color: '#6B7280', bgColor: '#F3F4F6', icon: 'close-circle' },
};
function DealDetailScreen() {
    const { id } = (0, expo_router_1.useLocalSearchParams)();
    const router = (0, expo_router_1.useRouter)();
    const { data, isLoading, error } = (0, react_query_1.useQuery)({
        queryKey: ['deal', id],
        queryFn: () => api_1.dealsApi.getById(id),
        enabled: !!id,
    });
    const deal = data?.data?.data;
    if (isLoading) {
        return (<react_native_1.View style={styles.loadingContainer}>
        <react_native_1.ActivityIndicator size="large" color="#F97316"/>
      </react_native_1.View>);
    }
    if (error || !deal) {
        return (<react_native_1.View style={styles.errorContainer}>
        <vector_icons_1.Ionicons name="alert-circle-outline" size={48} color="#DC2626"/>
        <react_native_1.Text style={styles.errorText}>Deal non trovato</react_native_1.Text>
      </react_native_1.View>);
    }
    const status = statusConfig[deal.status] || {
        label: deal.status,
        color: '#6B7280',
        bgColor: '#F3F4F6',
        icon: 'help-circle',
    };
    const canAccessVault = ['ESCROWED', 'OUTCOME_CONFIRMED', 'COMPLETED'].includes(deal.status);
    return (<react_native_1.ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Status Card */}
      <react_native_1.View style={styles.statusCard}>
        <react_native_1.View style={[styles.statusBadge, { backgroundColor: status.bgColor }]}>
          <vector_icons_1.Ionicons name={status.icon} size={16} color={status.color}/>
          <react_native_1.Text style={[styles.statusText, { color: status.color }]}>{status.label}</react_native_1.Text>
        </react_native_1.View>
        <react_native_1.Text style={styles.dateText}>
          {(0, date_fns_1.format)(new Date(deal.createdAt), 'dd MMM yyyy, HH:mm', { locale: locale_1.it })}
        </react_native_1.Text>
      </react_native_1.View>

      {/* Listing Info */}
      <react_native_1.View style={styles.section}>
        <react_native_1.Text style={styles.listingTitle}>{deal.listing?.title || 'Listing'}</react_native_1.Text>
        <react_native_1.Text style={styles.verticalCode}>{deal.listing?.verticalCode}</react_native_1.Text>
      </react_native_1.View>

      {/* Amount */}
      {deal.agreedAmount && (<react_native_1.View style={styles.amountCard}>
          <react_native_1.Text style={styles.amountLabel}>Importo concordato</react_native_1.Text>
          <react_native_1.Text style={styles.amountValue}>€{deal.agreedAmount}</react_native_1.Text>
          {deal.feeAmount && (<react_native_1.Text style={styles.feeText}>Commissione piattaforma: €{deal.feeAmount}</react_native_1.Text>)}
        </react_native_1.View>)}

      {/* Vault Access */}
      {deal.listing?.hasVault && (<react_native_1.View style={styles.section}>
          <react_native_1.View style={styles.vaultCard}>
            <react_native_1.View style={styles.vaultIcon}>
              <vector_icons_1.Ionicons name={canAccessVault ? 'lock-open' : 'lock-closed'} size={24} color={canAccessVault ? '#059669' : '#9CA3AF'}/>
            </react_native_1.View>
            <react_native_1.View style={styles.vaultInfo}>
              <react_native_1.Text style={styles.vaultTitle}>Vault sicuro</react_native_1.Text>
              <react_native_1.Text style={styles.vaultDescription}>
                {canAccessVault
                ? 'Contenuto disponibile'
                : "Disponibile dopo l'escrow"}
              </react_native_1.Text>
            </react_native_1.View>
            <react_native_1.TouchableOpacity style={[styles.vaultButton, !canAccessVault && styles.vaultButtonDisabled]} onPress={() => router.push(`/vault/${deal.id}`)} disabled={!canAccessVault}>
              <react_native_1.Text style={[styles.vaultButtonText, !canAccessVault && styles.vaultButtonTextDisabled]}>
                Accedi
              </react_native_1.Text>
            </react_native_1.TouchableOpacity>
          </react_native_1.View>
        </react_native_1.View>)}

      {/* Timeline */}
      <react_native_1.View style={styles.section}>
        <react_native_1.Text style={styles.sectionTitle}>Cronologia</react_native_1.Text>
        {deal.stateHistory?.map((history, index) => (<react_native_1.View key={index} style={styles.timelineItem}>
            <react_native_1.View style={styles.timelineDot}/>
            <react_native_1.View style={styles.timelineContent}>
              <react_native_1.Text style={styles.timelineState}>
                {history.fromState
                ? `${history.fromState} → ${history.toState}`
                : history.toState}
              </react_native_1.Text>
              <react_native_1.Text style={styles.timelineDate}>
                {(0, date_fns_1.format)(new Date(history.transitionedAt), 'dd MMM yyyy, HH:mm', { locale: locale_1.it })}
              </react_native_1.Text>
              {history.reason && (<react_native_1.Text style={styles.timelineReason}>{history.reason}</react_native_1.Text>)}
            </react_native_1.View>
          </react_native_1.View>))}
      </react_native_1.View>
    </react_native_1.ScrollView>);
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
    statusCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
    },
    dateText: {
        fontSize: 13,
        color: '#9CA3AF',
    },
    section: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        marginTop: 8,
    },
    listingTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 4,
    },
    verticalCode: {
        fontSize: 13,
        color: '#9CA3AF',
    },
    amountCard: {
        backgroundColor: '#F9FAFB',
        margin: 16,
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
    },
    amountLabel: {
        fontSize: 13,
        color: '#6B7280',
        marginBottom: 4,
    },
    amountValue: {
        fontSize: 36,
        fontWeight: '700',
        color: '#111827',
    },
    feeText: {
        fontSize: 13,
        color: '#9CA3AF',
        marginTop: 8,
    },
    vaultCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        padding: 16,
        borderRadius: 12,
    },
    vaultIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    vaultInfo: {
        flex: 1,
        marginLeft: 12,
    },
    vaultTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#111827',
    },
    vaultDescription: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 2,
    },
    vaultButton: {
        backgroundColor: '#F97316',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
    },
    vaultButtonDisabled: {
        backgroundColor: '#E5E7EB',
    },
    vaultButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    vaultButtonTextDisabled: {
        color: '#9CA3AF',
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 16,
    },
    timelineItem: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    timelineDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#F97316',
        marginTop: 6,
        marginRight: 12,
    },
    timelineContent: {
        flex: 1,
    },
    timelineState: {
        fontSize: 14,
        fontWeight: '500',
        color: '#111827',
    },
    timelineDate: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 2,
    },
    timelineReason: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 4,
        fontStyle: 'italic',
    },
});
//# sourceMappingURL=%5Bid%5D.js.map