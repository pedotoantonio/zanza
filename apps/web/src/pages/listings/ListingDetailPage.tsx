import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listingsApi, dealsApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { ArrowLeft, Euro, Eye, Clock, Shield, Lock, User, Loader2 } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { it } from 'date-fns/locale';

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuthStore();

  const { data, isLoading, error } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getById(id!),
    enabled: !!id,
  });

  const interestMutation = useMutation({
    mutationFn: () => dealsApi.manifestInterest(id!),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      navigate(`/deals/${response.data.data.id}`);
    },
  });

  const listing = data?.data?.data;

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-12 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-32 bg-gray-200 rounded mb-4"></div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <p className="text-red-600">Listing non trovato</p>
      </div>
    );
  }

  const isOwner = user?.id === listing.skilledUserId;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Torna indietro
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
              {listing.verticalCode}
            </span>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center">
                <Eye className="w-4 h-4 mr-1" />
                {listing.viewCount} visualizzazioni
              </span>
              <span className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                {formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true, locale: it })}
              </span>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">{listing.title}</h1>

          {listing.description && (
            <p className="text-gray-600">{listing.description}</p>
          )}
        </div>

        {/* Price & Actions */}
        <div className="p-6 bg-gray-50 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">Prezzo</p>
            <div className="flex items-center">
              <Euro className="w-6 h-6 text-gray-700 mr-1" />
              <span className="text-3xl font-bold text-gray-900">{listing.priceValue}</span>
              {listing.priceMode === 'NEGOTIABLE' && (
                <span className="ml-2 text-sm text-gray-500">(trattabile)</span>
              )}
            </div>
          </div>

          {!isOwner && isAuthenticated && listing.status === 'PUBLISHED' && (
            <button
              onClick={() => interestMutation.mutate()}
              disabled={interestMutation.isPending}
              className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 disabled:opacity-50 flex items-center"
            >
              {interestMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Invio...
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5 mr-2" />
                  Manifesta interesse
                </>
              )}
            </button>
          )}

          {!isAuthenticated && (
            <button
              onClick={() => navigate('/login')}
              className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary/90"
            >
              Accedi per contattare
            </button>
          )}
        </div>

        {/* Info sections */}
        <div className="p-6 grid md:grid-cols-2 gap-6">
          {/* Vault info */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <Lock className="w-5 h-5 text-blue-600 mr-2" />
              <h3 className="font-semibold text-blue-900">Informazioni protette</h3>
            </div>
            <p className="text-sm text-blue-700">
              {listing.hasVault
                ? 'Questo listing contiene informazioni sensibili in un vault crittografato, accessibile dopo l\'acquisto.'
                : 'Nessun vault associato a questo listing.'}
            </p>
          </div>

          {/* Seller info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <User className="w-5 h-5 text-gray-600 mr-2" />
              <h3 className="font-semibold text-gray-900">Venditore</h3>
            </div>
            <p className="text-sm text-gray-600">
              KYC Level: <span className="font-medium">{listing.skilledUser?.kycLevel || 'N/A'}</span>
            </p>
            <p className="text-sm text-gray-600">
              Su Zanzà da: {listing.skilledUser?.createdAt
                ? format(new Date(listing.skilledUser.createdAt), 'MMMM yyyy', { locale: it })
                : 'N/A'}
            </p>
          </div>
        </div>

        {/* Real estate details */}
        {listing.realEstateDetails && (
          <div className="p-6 border-t border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-4">Dettagli immobile</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-500">Area</p>
                <p className="font-medium">{listing.realEstateDetails.areaMacro}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Superficie</p>
                <p className="font-medium">{listing.realEstateDetails.areaSqm} m²</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Locali</p>
                <p className="font-medium">{listing.realEstateDetails.rooms}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Bagni</p>
                <p className="font-medium">{listing.realEstateDetails.bathrooms}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
