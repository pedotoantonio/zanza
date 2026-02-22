import Link from 'next/link';
import { useSession } from 'next-auth/react';
import useFetch from '../../hooks/useFetch';
import Spinner from '../../components/Spinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';

interface Offer {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
}

const OffersPage = () => {
  const { data: session } = useSession();
  const { data: offers, loading, error, refetch } = useFetch<Offer[]>('/api/offers');

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Offerte disponibili</h1>
      {session && session.user.role === 'SKILLED' && (
        <Link href="/offers/create" className="text-blue-500 hover:underline">
          Crea nuova offerta
        </Link>
      )}
      {loading && <Spinner />}
      {error && <ErrorMessage message={error} onRetry={refetch} />}
      {!loading && !error && offers && offers.length === 0 && (
        <EmptyState message="Nessuna offerta disponibile al momento." />
      )}
      {offers && offers.length > 0 && (
        <ul className="mt-4 space-y-4">
          {offers.map((o) => (
            <li key={o.id} className="border p-4 rounded hover:shadow-md transition-shadow">
              <h2 className="text-xl font-semibold">
                <Link href={`/offers/${o.id}`} className="hover:text-blue-500">
                  {o.title}
                </Link>
              </h2>
              <p>{o.description}</p>
              <p className="text-sm text-gray-600">{o.category} - ${o.price}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default OffersPage;
