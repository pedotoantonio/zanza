import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { dealsApi } from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';

const statusLabels: Record<string, { label: string; color: string; bgColor: string }> = {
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

type RoleFilter = 'all' | 'scout' | 'skilled';

export default function DealsScreen() {
  const router = useRouter();
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['myDeals', roleFilter],
    queryFn: () =>
      dealsApi.getMyDeals({
        role: roleFilter === 'all' ? undefined : roleFilter,
        limit: 50,
      }),
  });

  const deals = data?.data?.data || [];

  const renderDeal = ({ item }: { item: any }) => {
    const status = statusLabels[item.status] || {
      label: item.status,
      color: '#6B7280',
      bgColor: '#F3F4F6',
    };

    return (
      <TouchableOpacity
        style={styles.dealCard}
        onPress={() => router.push(`/deal/${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.statusBadge, { backgroundColor: status.bgColor }]}>
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
          <Text style={styles.verticalCode}>{item.listing?.verticalCode}</Text>
        </View>

        <Text style={styles.dealTitle} numberOfLines={2}>
          {item.listing?.title || 'Listing'}
        </Text>

        <View style={styles.cardFooter}>
          {item.agreedAmount ? (
            <Text style={styles.amount}>€{item.agreedAmount}</Text>
          ) : (
            <View />
          )}
          <View style={styles.timeContainer}>
            <Ionicons name="time-outline" size={14} color="#9CA3AF" />
            <Text style={styles.timeText}>
              {formatDistanceToNow(new Date(item.updatedAt), {
                addSuffix: true,
                locale: it,
              })}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Role Filter */}
      <View style={styles.filterContainer}>
        {(['all', 'scout', 'skilled'] as const).map((role) => (
          <TouchableOpacity
            key={role}
            style={[styles.filterButton, roleFilter === role && styles.filterButtonActive]}
            onPress={() => setRoleFilter(role)}
          >
            <Text
              style={[
                styles.filterButtonText,
                roleFilter === role && styles.filterButtonTextActive,
              ]}
            >
              {role === 'all' ? 'Tutti' : role === 'scout' ? 'Come Scout' : 'Come Skilled'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Deals List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F97316" />
        </View>
      ) : (
        <FlatList
          data={deals}
          renderItem={renderDeal}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#F97316"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="briefcase-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>Nessun deal trovato</Text>
              <TouchableOpacity
                style={styles.exploreButton}
                onPress={() => router.push('/(tabs)')}
              >
                <Text style={styles.exploreButtonText}>Esplora i listing</Text>
                <Ionicons name="arrow-forward" size={16} color="#F97316" />
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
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
