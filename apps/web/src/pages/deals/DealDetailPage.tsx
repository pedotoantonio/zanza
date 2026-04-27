import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { dealsApi } from '@/lib/api';
import { ArrowLeft, Euro, Lock, Unlock, Shield } from 'lucide-react';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

export default function DealDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['deal', id],
    queryFn: () => dealsApi.getById(id!),
    enabled: !!id,
  });

  const deal = data?.data?.data;

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-12 bg-gray-200 rounded w-3/4 mb-4"></div>
        </div>
      </div>
    );
  }

  if (error || !deal) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <p className="text-red-600">Deal non trovato</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Torna ai deal
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium bg-primary/10 text-primary px-3 py-1 rounded-full">
              {deal.status}
            </span>
            <span className="text-sm text-gray-500">
              {format(new Date(deal.createdAt), 'dd MMM yyyy HH:mm', { locale: it })}
            </span>
          </div>

          <h1 className="text-xl font-bold text-gray-900 mb-2">
            {deal.listing?.title || 'Deal'}
          </h1>
        </div>

        {deal.agreedAmount && (
          <div className="p-6 bg-gray-50 border-b border-gray-100">
            <p className="text-sm text-gray-500 mb-1">Importo concordato</p>
            <div className="flex items-center">
              <Euro className="w-6 h-6 text-gray-700 mr-1" />
              <span className="text-3xl font-bold text-gray-900">{deal.agreedAmount}</span>
            </div>
            {deal.feeAmount && (
              <p className="text-sm text-gray-500 mt-1">
                Commissione piattaforma: €{deal.feeAmount}
              </p>
            )}
          </div>
        )}

        {/* Vault Access Section */}
        {deal.listing?.hasVault && (
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                  ['ESCROWED', 'OUTCOME_CONFIRMED', 'COMPLETED'].includes(deal.status)
                    ? 'bg-green-100'
                    : 'bg-gray-100'
                }`}>
                  {['ESCROWED', 'OUTCOME_CONFIRMED', 'COMPLETED'].includes(deal.status) ? (
                    <Unlock className="w-5 h-5 text-green-600" />
                  ) : (
                    <Lock className="w-5 h-5 text-gray-500" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900 flex items-center">
                    <Shield className="w-4 h-4 mr-1 text-trust" />
                    Vault sicuro
                  </p>
                  <p className="text-sm text-gray-500">
                    {['ESCROWED', 'OUTCOME_CONFIRMED', 'COMPLETED'].includes(deal.status)
                      ? 'Contenuto disponibile'
                      : 'Disponibile dopo l\'escrow'}
                  </p>
                </div>
              </div>
              <Link
                to={`/vault/${deal.id}`}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  ['ESCROWED', 'OUTCOME_CONFIRMED', 'COMPLETED'].includes(deal.status)
                    ? 'bg-primary text-white hover:bg-primary/90'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed pointer-events-none'
                }`}
              >
                Accedi al Vault
              </Link>
            </div>
          </div>
        )}

        <div className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Cronologia</h3>
          <div className="space-y-3">
            {deal.stateHistory?.map((history: any, index: number) => (
              <div key={index} className="flex items-start">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3"></div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {history.fromState ? `${history.fromState} → ${history.toState}` : history.toState}
                  </p>
                  <p className="text-xs text-gray-500">
                    {format(new Date(history.transitionedAt), 'dd MMM yyyy HH:mm', { locale: it })}
                  </p>
                  {history.reason && (
                    <p className="text-xs text-gray-600 mt-1">{history.reason}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
