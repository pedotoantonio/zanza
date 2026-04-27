import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { dealsApi } from '@/lib/api';
import { Briefcase, ArrowRight, Clock, Euro } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';

const statusLabels: Record<string, { label: string; color: string }> = {
  INTEREST_MANIFESTED: { label: 'Interesse', color: 'bg-blue-100 text-blue-700' },
  TERMS_PROPOSED: { label: 'Termini proposti', color: 'bg-yellow-100 text-yellow-700' },
  TERMS_ACCEPTED: { label: 'Accettato', color: 'bg-green-100 text-green-700' },
  ESCROWED: { label: 'In escrow', color: 'bg-purple-100 text-purple-700' },
  OUTCOME_PENDING: { label: 'Esito pendente', color: 'bg-orange-100 text-orange-700' },
  OUTCOME_CONFIRMED: { label: 'Confermato', color: 'bg-green-100 text-green-700' },
  COMPLETED: { label: 'Completato', color: 'bg-green-100 text-green-700' },
  DISPUTED: { label: 'Contestato', color: 'bg-red-100 text-red-700' },
  REJECTED: { label: 'Rifiutato', color: 'bg-gray-100 text-gray-700' },
};

export default function DealsPage() {
  const [roleFilter, setRoleFilter] = useState<'all' | 'scout' | 'skilled'>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['myDeals', roleFilter],
    queryFn: () => dealsApi.getMyDeals({
      role: roleFilter === 'all' ? undefined : roleFilter,
      limit: 50,
    }),
  });

  const deals = data?.data?.data || [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">I miei deal</h1>
        <div className="flex gap-2">
          {(['all', 'scout', 'skilled'] as const).map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                roleFilter === role
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {role === 'all' ? 'Tutti' : role === 'scout' ? 'Come Scout' : 'Come Skilled'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-5 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : deals.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl">
          <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Nessun deal trovato</p>
          <Link
            to="/listings"
            className="inline-flex items-center text-primary font-medium hover:underline"
          >
            Esplora i listing
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {deals.map((deal: any) => (
            <Link
              key={deal.id}
              to={`/deals/${deal.id}`}
              className="block bg-white rounded-xl p-5 hover:shadow-md transition-shadow border border-gray-100"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs px-2 py-1 rounded ${statusLabels[deal.status]?.color || 'bg-gray-100 text-gray-700'}`}>
                      {statusLabels[deal.status]?.label || deal.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      {deal.listing?.verticalCode}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {deal.listing?.title || 'Listing'}
                  </h3>
                </div>
                {deal.agreedAmount && (
                  <div className="text-right">
                    <div className="flex items-center text-gray-900 font-semibold">
                      <Euro className="w-4 h-4 mr-1" />
                      {deal.agreedAmount}
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center text-sm text-gray-500">
                <Clock className="w-4 h-4 mr-1" />
                {formatDistanceToNow(new Date(deal.updatedAt), { addSuffix: true, locale: it })}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
