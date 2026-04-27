'use client';

import { useQuery } from '@tanstack/react-query';
import { Users, FileText, Briefcase, Euro, TrendingUp, AlertTriangle } from 'lucide-react';
import { adminApi } from '@/lib/api';

const statCards = [
  { name: 'Utenti totali', key: 'totalUsers', icon: Users, color: 'bg-blue-500' },
  { name: 'Listings attivi', key: 'activeListings', icon: FileText, color: 'bg-green-500' },
  { name: 'Deals in corso', key: 'activeDeals', icon: Briefcase, color: 'bg-purple-500' },
  { name: 'Volume totale', key: 'totalVolume', icon: Euro, color: 'bg-primary', prefix: '€' },
  { name: 'Commissioni', key: 'totalFees', icon: TrendingUp, color: 'bg-emerald-500', prefix: '€' },
  { name: 'Dispute aperte', key: 'openDisputes', icon: AlertTriangle, color: 'bg-red-500' },
];

export function DashboardContent() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: () => adminApi.getStats(),
  });

  const stats = data?.data?.data || {};

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Panoramica</h2>
        <p className="text-gray-600 mt-1">Statistiche principali della piattaforma</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card) => (
          <div
            key={card.key}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{card.name}</p>
                {isLoading ? (
                  <div className="h-8 w-24 bg-gray-200 rounded animate-pulse mt-1" />
                ) : (
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {card.prefix || ''}{stats[card.key]?.toLocaleString() || 0}
                  </p>
                )}
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Ultimi deal
          </h3>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {(stats.recentDeals || []).slice(0, 5).map((deal: any) => (
                <div
                  key={deal.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <div>
                    <p className="font-medium text-gray-900">{deal.listing?.title}</p>
                    <p className="text-sm text-gray-500">{deal.status}</p>
                  </div>
                  {deal.agreedAmount && (
                    <span className="font-semibold text-gray-900">
                      €{deal.agreedAmount}
                    </span>
                  )}
                </div>
              ))}
              {(!stats.recentDeals || stats.recentDeals.length === 0) && (
                <p className="text-gray-500 text-center py-4">Nessun deal recente</p>
              )}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Nuovi utenti
          </h3>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {(stats.recentUsers || []).slice(0, 5).map((user: any) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                      <Users className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{user.email}</p>
                      <p className="text-sm text-gray-500">KYC: {user.kycLevel}</p>
                    </div>
                  </div>
                </div>
              ))}
              {(!stats.recentUsers || stats.recentUsers.length === 0) && (
                <p className="text-gray-500 text-center py-4">Nessun utente recente</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
