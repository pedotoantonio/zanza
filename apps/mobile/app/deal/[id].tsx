import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { dealsApi } from '@/lib/api';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

const statusConfig: Record<string, { label: string; color: string; bgColor: string; icon: string }> = {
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

export default function DealDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ['deal', id],
    queryFn: () => dealsApi.getById(id!),
    enabled: !!id,
  });

  const deal = data?.data?.data;

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }

  if (error || !deal) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
        <Text style={styles.errorText}>Deal non trovato</Text>
      </View>
    );
  }

  const status = statusConfig[deal.status] || {
    label: deal.status,
    color: '#6B7280',
    bgColor: '#F3F4F6',
    icon: 'help-circle',
  };

  const canAccessVault = ['ESCROWED', 'OUTCOME_CONFIRMED', 'COMPLETED'].includes(deal.status);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Status Card */}
      <View style={styles.statusCard}>
        <View style={[styles.statusBadge, { backgroundColor: status.bgColor }]}>
          <Ionicons name={status.icon as any} size={16} color={status.color} />
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
        <Text style={styles.dateText}>
          {format(new Date(deal.createdAt), 'dd MMM yyyy, HH:mm', { locale: it })}
        </Text>
      </View>

      {/* Listing Info */}
      <View style={styles.section}>
        <Text style={styles.listingTitle}>{deal.listing?.title || 'Listing'}</Text>
        <Text style={styles.verticalCode}>{deal.listing?.verticalCode}</Text>
      </View>

      {/* Amount */}
      {deal.agreedAmount && (
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Importo concordato</Text>
          <Text style={styles.amountValue}>€{deal.agreedAmount}</Text>
          {deal.feeAmount && (
            <Text style={styles.feeText}>Commissione piattaforma: €{deal.feeAmount}</Text>
          )}
        </View>
      )}

      {/* Vault Access */}
      {deal.listing?.hasVault && (
        <View style={styles.section}>
          <View style={styles.vaultCard}>
            <View style={styles.vaultIcon}>
              <Ionicons
                name={canAccessVault ? 'lock-open' : 'lock-closed'}
                size={24}
                color={canAccessVault ? '#059669' : '#9CA3AF'}
              />
            </View>
            <View style={styles.vaultInfo}>
              <Text style={styles.vaultTitle}>Vault sicuro</Text>
              <Text style={styles.vaultDescription}>
                {canAccessVault
                  ? 'Contenuto disponibile'
                  : "Disponibile dopo l'escrow"}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.vaultButton, !canAccessVault && styles.vaultButtonDisabled]}
              onPress={() => router.push(`/vault/${deal.id}`)}
              disabled={!canAccessVault}
            >
              <Text style={[styles.vaultButtonText, !canAccessVault && styles.vaultButtonTextDisabled]}>
                Accedi
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Timeline */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cronologia</Text>
        {deal.stateHistory?.map((history: any, index: number) => (
          <View key={index} style={styles.timelineItem}>
            <View style={styles.timelineDot} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineState}>
                {history.fromState
                  ? `${history.fromState} → ${history.toState}`
                  : history.toState}
              </Text>
              <Text style={styles.timelineDate}>
                {format(new Date(history.transitionedAt), 'dd MMM yyyy, HH:mm', { locale: it })}
              </Text>
              {history.reason && (
                <Text style={styles.timelineReason}>{history.reason}</Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
