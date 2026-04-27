'use client';

import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Clock, ChevronRight } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';

export function DisputesContent() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminDisputes'],
    queryFn: () => adminApi.getDisputes({ limit: 50 }),
  });

  const disputes = data?.data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dispute</h2>
        <p className="text-gray-600">Gestione contestazioni</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
              <div className="h-4 bg-gray-200 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : disputes.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Nessuna disputa aperta</p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((dispute: any) => (
            <div
              key={dispute.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {dispute.deal?.listing?.title || 'Disputa'}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {dispute.reason || 'Nessuna motivazione fornita'}
                    </p>
                    <div className="flex items-center mt-2 text-sm text-gray-500">
                      <Clock className="w-4 h-4 mr-1" />
                      {formatDistanceToNow(new Date(dispute.createdAt), {
                        addSuffix: true,
                        locale: it,
                      })}
                    </div>
                  </div>
                </div>
                <button className="flex items-center text-primary hover:text-primary/80 font-medium text-sm">
                  Risolvi
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
