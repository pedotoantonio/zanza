import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { listingsApi } from '@/lib/api';
import { PlusCircle, Eye, Euro, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';

export default function MyListingsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['myListings'],
    queryFn: () => listingsApi.getMyListings({ limit: 50 }),
  });

  const listings = data?.data?.data || [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">I miei listing</h1>
        <Link
          to="/listings/new"
          className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary/90 flex items-center"
        >
          <PlusCircle className="w-4 h-4 mr-2" />
          Nuovo listing
        </Link>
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
      ) : listings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl">
          <p className="text-gray-600 mb-4">Non hai ancora creato nessun listing</p>
          <Link
            to="/listings/new"
            className="inline-flex items-center text-primary font-medium hover:underline"
          >
            <PlusCircle className="w-4 h-4 mr-2" />
            Crea il tuo primo listing
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((listing: any) => (
            <Link
              key={listing.id}
              to={`/listings/${listing.id}`}
              className="block bg-white rounded-xl p-5 hover:shadow-md transition-shadow border border-gray-100"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                      {listing.verticalCode}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      listing.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' :
                      listing.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {listing.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{listing.title}</h3>
                </div>
                <div className="text-right">
                  <div className="flex items-center text-gray-900 font-semibold">
                    <Euro className="w-4 h-4 mr-1" />
                    {listing.priceValue}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center">
                  <Eye className="w-4 h-4 mr-1" />
                  {listing.viewCount} views
                </span>
                <span className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true, locale: it })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
