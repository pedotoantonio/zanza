"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = VaultAccessScreen;
const react_1 = require("react");
const react_native_1 = require("react-native");
const expo_router_1 = require("expo-router");
const react_query_1 = require("@tanstack/react-query");
const vector_icons_1 = require("@expo/vector-icons");
const api_1 = require("@/lib/api");
function VaultAccessScreen() {
    const { dealId } = (0, expo_router_1.useLocalSearchParams)();
    const [decryptedContent, setDecryptedContent] = (0, react_1.useState)(null);
    const { data: dealData, isLoading: dealLoading } = (0, react_query_1.useQuery)({
        queryKey: ['deal', dealId],
        queryFn: () => api_1.dealsApi.getById(dealId),
        enabled: !!dealId,
    });
    const deal = dealData?.data?.data;
    const accessMutation = (0, react_query_1.useMutation)({
        mutationFn: () => api_1.vaultApi.access(deal.listing.id, dealId),
        onSuccess: (response) => {
            setDecryptedContent(response.data.data.decryptedPayload);
        },
        onError: (error) => {
            react_native_1.Alert.alert('Errore', error.response?.data?.error?.message || "Errore durante l'accesso al vault");
        },
    });
    if (dealLoading) {
        return (<react_native_1.View style={styles.loadingContainer}>
        <react_native_1.ActivityIndicator size="large" color="#F97316"/>
      </react_native_1.View>);
    }
    if (!deal) {
        return (<react_native_1.View style={styles.errorContainer}>
        <vector_icons_1.Ionicons name="alert-circle-outline" size={48} color="#DC2626"/>
        <react_native_1.Text style={styles.errorText}>Deal non trovato</react_native_1.Text>
      </react_native_1.View>);
    }
    const canAccess = ['ESCROWED', 'OUTCOME_CONFIRMED', 'COMPLETED'].includes(deal.status);
    return (<react_native_1.ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <react_native_1.View style={styles.header}>
        <react_native_1.View style={[styles.statusBadge, canAccess ? styles.statusUnlocked : styles.statusLocked]}>
          <vector_icons_1.Ionicons name={canAccess ? 'lock-open' : 'lock-closed'} size={16} color={canAccess ? '#059669' : '#B45309'}/>
          <react_native_1.Text style={[styles.statusText, canAccess ? styles.statusTextUnlocked : styles.statusTextLocked]}>
            {canAccess ? 'Sbloccato' : 'Bloccato'}
          </react_native_1.Text>
        </react_native_1.View>
      </react_native_1.View>

      {/* Listing Info */}
      <react_native_1.View style={styles.section}>
        <react_native_1.View style={styles.listingCard}>
          <react_native_1.View style={styles.verticalBadge}>
            <react_native_1.Text style={styles.verticalText}>{deal.listing?.verticalCode}</react_native_1.Text>
          </react_native_1.View>
          <react_native_1.Text style={styles.listingTitle}>{deal.listing?.title}</react_native_1.Text>
          <react_native_1.View style={styles.securityInfo}>
            <vector_icons_1.Ionicons name="shield-checkmark" size={16} color="#0EA5E9"/>
            <react_native_1.Text style={styles.securityText}>Protetto con AES-256</react_native_1.Text>
          </react_native_1.View>
        </react_native_1.View>
      </react_native_1.View>

      {/* Access Section */}
      {!canAccess ? (<react_native_1.View style={styles.section}>
          <react_native_1.View style={styles.warningCard}>
            <vector_icons_1.Ionicons name="warning" size={24} color="#B45309"/>
            <react_native_1.View style={styles.warningContent}>
              <react_native_1.Text style={styles.warningTitle}>Vault non accessibile</react_native_1.Text>
              <react_native_1.Text style={styles.warningText}>
                Il contenuto sara disponibile quando il deal raggiungera lo stato ESCROWED.
                {'\n'}Stato attuale: {deal.status}
              </react_native_1.Text>
            </react_native_1.View>
          </react_native_1.View>
        </react_native_1.View>) : !decryptedContent ? (<react_native_1.View style={styles.section}>
          <react_native_1.View style={styles.accessCard}>
            <react_native_1.View style={styles.accessIcon}>
              <vector_icons_1.Ionicons name="lock-closed" size={32} color="#F97316"/>
            </react_native_1.View>
            <react_native_1.Text style={styles.accessTitle}>Pronto per l'accesso</react_native_1.Text>
            <react_native_1.Text style={styles.accessText}>
              Il vault e sbloccato. Tocca per visualizzare il contenuto decriptato.
            </react_native_1.Text>
            <react_native_1.TouchableOpacity style={[styles.accessButton, accessMutation.isPending && styles.accessButtonDisabled]} onPress={() => accessMutation.mutate()} disabled={accessMutation.isPending}>
              {accessMutation.isPending ? (<react_native_1.ActivityIndicator color="#FFFFFF"/>) : (<>
                  <vector_icons_1.Ionicons name="lock-open" size={20} color="#FFFFFF"/>
                  <react_native_1.Text style={styles.accessButtonText}>Accedi al vault</react_native_1.Text>
                </>)}
            </react_native_1.TouchableOpacity>
          </react_native_1.View>
        </react_native_1.View>) : (<react_native_1.View style={styles.section}>
          <react_native_1.View style={styles.successHeader}>
            <vector_icons_1.Ionicons name="checkmark-circle" size={20} color="#059669"/>
            <react_native_1.Text style={styles.successText}>Contenuto decriptato</react_native_1.Text>
          </react_native_1.View>
          <react_native_1.View style={styles.contentCard}>
            <react_native_1.Text style={styles.contentText}>
              {typeof decryptedContent === 'string'
                ? decryptedContent
                : JSON.stringify(decryptedContent, null, 2)}
            </react_native_1.Text>
          </react_native_1.View>
        </react_native_1.View>)}

      {/* Security Note */}
      <react_native_1.View style={styles.securityNote}>
        <vector_icons_1.Ionicons name="information-circle-outline" size={20} color="#6B7280"/>
        <react_native_1.Text style={styles.securityNoteText}>
          Tutti gli accessi al vault sono registrati e tracciati per la tua sicurezza.
        </react_native_1.Text>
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
    header: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
    },
    statusUnlocked: {
        backgroundColor: '#D1FAE5',
    },
    statusLocked: {
        backgroundColor: '#FEF3C7',
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
    },
    statusTextUnlocked: {
        color: '#059669',
    },
    statusTextLocked: {
        color: '#B45309',
    },
    section: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        marginTop: 8,
    },
    listingCard: {
        backgroundColor: '#F9FAFB',
        padding: 16,
        borderRadius: 12,
    },
    verticalBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#FFF7ED',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
        marginBottom: 8,
    },
    verticalText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#F97316',
    },
    listingTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 8,
    },
    securityInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    securityText: {
        fontSize: 13,
        color: '#0EA5E9',
    },
    warningCard: {
        flexDirection: 'row',
        backgroundColor: '#FEF3C7',
        padding: 16,
        borderRadius: 12,
        gap: 12,
    },
    warningContent: {
        flex: 1,
    },
    warningTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#B45309',
        marginBottom: 4,
    },
    warningText: {
        fontSize: 13,
        color: '#92400E',
        lineHeight: 20,
    },
    accessCard: {
        alignItems: 'center',
        padding: 24,
    },
    accessIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#FFF7ED',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    accessTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 8,
    },
    accessText: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    accessButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F97316',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
    },
    accessButtonDisabled: {
        opacity: 0.6,
    },
    accessButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    successHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#D1FAE5',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 8,
        marginBottom: 12,
        gap: 8,
    },
    successText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#059669',
    },
    contentCard: {
        backgroundColor: '#F9FAFB',
        padding: 16,
        borderRadius: 8,
    },
    contentText: {
        fontSize: 14,
        color: '#111827',
        fontFamily: 'monospace',
        lineHeight: 22,
    },
    securityNote: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        gap: 8,
    },
    securityNoteText: {
        flex: 1,
        fontSize: 12,
        color: '#6B7280',
        lineHeight: 18,
    },
});
//# sourceMappingURL=%5BdealId%5D.js.map