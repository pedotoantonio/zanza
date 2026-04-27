import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { dealsApi, vaultApi } from '@/lib/api';

export default function VaultAccessScreen() {
  const { dealId } = useLocalSearchParams<{ dealId: string }>();
  const [decryptedContent, setDecryptedContent] = useState<string | null>(null);

  const { data: dealData, isLoading: dealLoading } = useQuery({
    queryKey: ['deal', dealId],
    queryFn: () => dealsApi.getById(dealId!),
    enabled: !!dealId,
  });

  const deal = dealData?.data?.data;

  const accessMutation = useMutation({
    mutationFn: () => vaultApi.access(deal!.listing!.id, dealId!),
    onSuccess: (response) => {
      setDecryptedContent(response.data.data.decryptedPayload);
    },
    onError: (error: any) => {
      Alert.alert(
        'Errore',
        error.response?.data?.error?.message || "Errore durante l'accesso al vault"
      );
    },
  });

  if (dealLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }

  if (!deal) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
        <Text style={styles.errorText}>Deal non trovato</Text>
      </View>
    );
  }

  const canAccess = ['ESCROWED', 'OUTCOME_CONFIRMED', 'COMPLETED'].includes(deal.status);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.statusBadge, canAccess ? styles.statusUnlocked : styles.statusLocked]}>
          <Ionicons
            name={canAccess ? 'lock-open' : 'lock-closed'}
            size={16}
            color={canAccess ? '#059669' : '#B45309'}
          />
          <Text style={[styles.statusText, canAccess ? styles.statusTextUnlocked : styles.statusTextLocked]}>
            {canAccess ? 'Sbloccato' : 'Bloccato'}
          </Text>
        </View>
      </View>

      {/* Listing Info */}
      <View style={styles.section}>
        <View style={styles.listingCard}>
          <View style={styles.verticalBadge}>
            <Text style={styles.verticalText}>{deal.listing?.verticalCode}</Text>
          </View>
          <Text style={styles.listingTitle}>{deal.listing?.title}</Text>
          <View style={styles.securityInfo}>
            <Ionicons name="shield-checkmark" size={16} color="#0EA5E9" />
            <Text style={styles.securityText}>Protetto con AES-256</Text>
          </View>
        </View>
      </View>

      {/* Access Section */}
      {!canAccess ? (
        <View style={styles.section}>
          <View style={styles.warningCard}>
            <Ionicons name="warning" size={24} color="#B45309" />
            <View style={styles.warningContent}>
              <Text style={styles.warningTitle}>Vault non accessibile</Text>
              <Text style={styles.warningText}>
                Il contenuto sara disponibile quando il deal raggiungera lo stato ESCROWED.
                {'\n'}Stato attuale: {deal.status}
              </Text>
            </View>
          </View>
        </View>
      ) : !decryptedContent ? (
        <View style={styles.section}>
          <View style={styles.accessCard}>
            <View style={styles.accessIcon}>
              <Ionicons name="lock-closed" size={32} color="#F97316" />
            </View>
            <Text style={styles.accessTitle}>Pronto per l'accesso</Text>
            <Text style={styles.accessText}>
              Il vault e sbloccato. Tocca per visualizzare il contenuto decriptato.
            </Text>
            <TouchableOpacity
              style={[styles.accessButton, accessMutation.isPending && styles.accessButtonDisabled]}
              onPress={() => accessMutation.mutate()}
              disabled={accessMutation.isPending}
            >
              {accessMutation.isPending ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="lock-open" size={20} color="#FFFFFF" />
                  <Text style={styles.accessButtonText}>Accedi al vault</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.section}>
          <View style={styles.successHeader}>
            <Ionicons name="checkmark-circle" size={20} color="#059669" />
            <Text style={styles.successText}>Contenuto decriptato</Text>
          </View>
          <View style={styles.contentCard}>
            <Text style={styles.contentText}>
              {typeof decryptedContent === 'string'
                ? decryptedContent
                : JSON.stringify(decryptedContent, null, 2)}
            </Text>
          </View>
        </View>
      )}

      {/* Security Note */}
      <View style={styles.securityNote}>
        <Ionicons name="information-circle-outline" size={20} color="#6B7280" />
        <Text style={styles.securityNoteText}>
          Tutti gli accessi al vault sono registrati e tracciati per la tua sicurezza.
        </Text>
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
