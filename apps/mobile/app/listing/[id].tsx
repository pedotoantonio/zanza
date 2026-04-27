import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { listingsApi, dealsApi } from '@/lib/api';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

const verticalLabels: Record<string, string> = {
  REAL_ESTATE: 'Immobiliare',
  VEHICLES: 'Veicoli',
  RECRUITING: 'Recruiting',
  CONTACTS: 'Contatti',
  COLLECTIBLES: 'Collezionismo',
};

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getById(id!),
    enabled: !!id,
  });

  const listing = data?.data?.data;

  const interestMutation = useMutation({
    mutationFn: () => dealsApi.manifestInterest(id!),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      Alert.alert('Successo', 'Interesse manifestato con successo!', [
        {
          text: 'Vai al deal',
          onPress: () => router.push(`/deal/${response.data.data.id}`),
        },
        { text: 'OK' },
      ]);
    },
    onError: (error: any) => {
      Alert.alert(
        'Errore',
        error.response?.data?.error?.message || "Errore nella manifestazione d'interesse"
      );
    },
  });

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }

  if (error || !listing) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
        <Text style={styles.errorText}>Listing non trovato</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.verticalBadge}>
              <Text style={styles.verticalText}>
                {verticalLabels[listing.verticalCode] || listing.verticalCode}
              </Text>
            </View>
            {listing.hasVault && (
              <View style={styles.vaultBadge}>
                <Ionicons name="shield-checkmark" size={14} color="#0EA5E9" />
                <Text style={styles.vaultText}>Vault sicuro</Text>
              </View>
            )}
          </View>
          <Text style={styles.title}>{listing.title}</Text>
          <Text style={styles.date}>
            Pubblicato il {format(new Date(listing.createdAt), 'dd MMMM yyyy', { locale: it })}
          </Text>
        </View>

        {/* Price */}
        <View style={styles.priceCard}>
          <Text style={styles.priceLabel}>Prezzo richiesto</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceValue}>€{listing.priceValue}</Text>
            {listing.priceMode === 'NEGOTIABLE' && (
              <View style={styles.negotiableBadge}>
                <Text style={styles.negotiableText}>Trattabile</Text>
              </View>
            )}
          </View>
        </View>

        {/* Description */}
        {listing.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Descrizione</Text>
            <Text style={styles.description}>{listing.description}</Text>
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="eye-outline" size={20} color="#6B7280" />
            <Text style={styles.statValue}>{listing.viewCount}</Text>
            <Text style={styles.statLabel}>Visualizzazioni</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="chatbubble-outline" size={20} color="#6B7280" />
            <Text style={styles.statValue}>{listing.dealCount || 0}</Text>
            <Text style={styles.statLabel}>Deal attivi</Text>
          </View>
        </View>

        {/* Seller info placeholder */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Venditore</Text>
          <View style={styles.sellerCard}>
            <View style={styles.sellerAvatar}>
              <Ionicons name="person" size={24} color="#F97316" />
            </View>
            <View style={styles.sellerInfo}>
              <Text style={styles.sellerName}>Scout verificato</Text>
              <View style={styles.sellerMeta}>
                <Ionicons name="shield-checkmark" size={14} color="#059669" />
                <Text style={styles.sellerMetaText}>KYC verificato</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPrice}>
          <Text style={styles.bottomPriceLabel}>Prezzo</Text>
          <Text style={styles.bottomPriceValue}>€{listing.priceValue}</Text>
        </View>
        <TouchableOpacity
          style={[styles.ctaButton, interestMutation.isPending && styles.ctaButtonDisabled]}
          onPress={() => interestMutation.mutate()}
          disabled={interestMutation.isPending}
        >
          {interestMutation.isPending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="hand-right" size={20} color="#FFFFFF" />
              <Text style={styles.ctaButtonText}>Manifesta interesse</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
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
