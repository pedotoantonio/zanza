import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { vaultApi, dealsApi } from '@/lib/api';
import { ArrowLeft, Lock, Unlock, Shield, Eye, AlertTriangle, Check } from 'lucide-react';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

export default function VaultAccessPage() {
  const { dealId } = useParams<{ dealId: string }>();
  const navigate = useNavigate();
  const [decryptedContent, setDecryptedContent] = useState<string | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);

  // Fetch deal details
  const { data: dealData, isLoading: dealLoading } = useQuery({
    queryKey: ['deal', dealId],
    queryFn: () => dealsApi.getById(dealId!),
    enabled: !!dealId,
  });

  const deal = dealData?.data?.data;

  // Fetch vault access logs
  const { data: logsData, refetch: refetchLogs } = useQuery({
    queryKey: ['vaultLogs', deal?.listing?.id],
    queryFn: () => vaultApi.getAccessLogs(deal!.listing!.id),
    enabled: !!deal?.listing?.id,
  });

  const accessLogs = logsData?.data?.data || [];

  // Access vault mutation
  const accessMutation = useMutation({
    mutationFn: () => vaultApi.access(deal!.listing!.id, dealId!),
    onSuccess: (response) => {
      setDecryptedContent(response.data.data.decryptedPayload);
      setAccessError(null);
      refetchLogs();
    },
    onError: (error: any) => {
      setAccessError(error.response?.data?.error?.message || 'Errore durante l\'accesso al vault');
    },
  });

  const handleAccessVault = () => {
    accessMutation.mutate();
  };

  if (dealLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-48 bg-gray-200 rounded mb-4"></div>
        </div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <p className="text-red-600">Deal non trovato</p>
      </div>
    );
  }

  const canAccessVault = ['ESCROWED', 'OUTCOME_CONFIRMED', 'COMPLETED'].includes(deal.status);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Torna al deal
      </button>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Vault sicuro</h1>
        <div className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${
          canAccessVault
            ? 'bg-green-100 text-green-700'
            : 'bg-yellow-100 text-yellow-700'
        }`}>
          {canAccessVault ? (
            <>
              <Unlock className="w-4 h-4 mr-1" />
              Sbloccato
            </>
          ) : (
            <>
              <Lock className="w-4 h-4 mr-1" />
              Bloccato
            </>
          )}
        </div>
      </div>

      {/* Listing Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">
              {deal.listing?.verticalCode}
            </span>
            <h2 className="text-lg font-semibold text-gray-900 mt-2">
              {deal.listing?.title}
            </h2>
          </div>
          <div className="flex items-center">
            <Shield className="w-5 h-5 text-trust mr-2" />
            <span className="text-sm text-gray-600">Protetto con AES-256</span>
          </div>
        </div>
      </div>

      {/* Access Section */}
      {!canAccessVault ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-6">
          <div className="flex items-start">
            <AlertTriangle className="w-6 h-6 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-800 mb-1">
                Vault non ancora accessibile
              </h3>
              <p className="text-sm text-yellow-700">
                Il contenuto del vault sara accessibile quando il deal raggiungera lo stato
                <strong> ESCROWED</strong> o superiore. Stato attuale: <strong>{deal.status}</strong>
              </p>
            </div>
          </div>
        </div>
      ) : !decryptedContent ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Pronto per l'accesso
            </h3>
            <p className="text-gray-600 mb-6">
              Il vault e sbloccato. Clicca per visualizzare il contenuto decriptato.
            </p>

            {accessError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-red-600">{accessError}</p>
              </div>
            )}

            <button
              onClick={handleAccessVault}
              disabled={accessMutation.isPending}
              className="btn-primary inline-flex items-center"
            >
              {accessMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Decriptazione in corso...
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4 mr-2" />
                  Accedi al vault
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div className="bg-green-50 border-b border-green-200 px-6 py-3 flex items-center">
            <Check className="w-5 h-5 text-green-600 mr-2" />
            <span className="font-medium text-green-800">Contenuto decriptato con successo</span>
          </div>
          <div className="p-6">
            <pre className="bg-gray-50 rounded-lg p-4 text-sm text-gray-800 whitespace-pre-wrap font-mono overflow-x-auto">
              {typeof decryptedContent === 'string'
                ? decryptedContent
                : JSON.stringify(decryptedContent, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Access Logs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 flex items-center">
            <Eye className="w-5 h-5 mr-2 text-gray-500" />
            Log degli accessi
          </h3>
        </div>

        {accessLogs.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            Nessun accesso registrato
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {accessLogs.map((log: any, index: number) => (
              <div key={index} className="px-6 py-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                    <Eye className="w-4 h-4 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Accesso {log.purpose || 'deal_access'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {log.ipAddress || 'IP non disponibile'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">
                    {format(new Date(log.accessedAt), 'dd MMM yyyy', { locale: it })}
                  </p>
                  <p className="text-xs text-gray-400">
                    {format(new Date(log.accessedAt), 'HH:mm:ss')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
