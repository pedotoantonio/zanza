'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, Euro, ChevronLeft, ChevronRight } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

const statusLabels: Record<string, { label: string; color: string }> = {
  INTEREST_MANIFESTED: { label: 'Interesse', color: 'bg-blue-100 text-blue-800' },
  TERMS_PROPOSED: { label: 'Termini proposti', color: 'bg-yellow-100 text-yellow-800' },
  TERMS_ACCEPTED: { label: 'Accettato', color: 'bg-green-100 text-green-800' },
  ESCROWED: { label: 'In escrow', color: 'bg-purple-100 text-purple-800' },
  OUTCOME_PENDING: { label: 'Esito pendente', color: 'bg-orange-100 text-orange-800' },
  OUTCOME_CONFIRMED: { label: 'Confermato', color: 'bg-green-100 text-green-800' },
  COMPLETED: { label: 'Completato', color: 'bg-green-100 text-green-800' },
  DISPUTED: { label: 'Contestato', color: 'bg-red-100 text-red-800' },
  REJECTED: { label: 'Rifiutato', color: 'bg-gray-100 text-gray-800' },
};

export function DealsContent() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['adminDeals', page, statusFilter],
    queryFn: () => adminApi.getDeals({ page, limit: 20, status: statusFilter || undefined }),
  });

  const deals = data?.data?.data || [];
  const meta = data?.data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Deals</h2>
        <p className="text-gray-600">Gestione transazioni</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
        >
          <option value="">Tutti gli stati</option>
          {Object.keys(statusLabels).map((status) => (
            <option key={status} value={status}>{statusLabels[status].label}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Deal
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Stato
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Importo
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Data
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">
                  Azioni
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="px-6 py-4">
                      <div className="h-6 bg-gray-100 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : deals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    Nessun deal trovato
                  </td>
                </tr>
              ) : (
                deals.map((deal: any) => (
                  <tr key={deal.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Briefcase className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 line-clamp-1">
                            {deal.listing?.title || 'N/A'}
                          </p>
                          <p className="text-xs text-gray-500">{deal.id.slice(0, 8)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        statusLabels[deal.status]?.color || 'bg-gray-100 text-gray-800'
                      }`}>
                        {statusLabels[deal.status]?.label || deal.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {deal.agreedAmount ? (
                        <div className="flex items-center">
                          <Euro className="w-4 h-4 text-gray-400 mr-1" />
                          <span className="font-medium text-gray-900">{deal.agreedAmount}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {format(new Date(deal.createdAt), 'dd MMM yyyy', { locale: it })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-primary hover:text-primary/80 font-medium text-sm">
                        Dettagli
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {meta && meta.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">Pagina {meta.page} di {meta.totalPages}</p>
            <div className="flex items-center space-x-2">
              <button onClick={() => setPage(page - 1)} disabled={!meta.hasPreviousPage} className="p-2 border rounded-lg disabled:opacity-50">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={() => setPage(page + 1)} disabled={!meta.hasNextPage} className="p-2 border rounded-lg disabled:opacity-50">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
