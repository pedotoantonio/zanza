import Link from 'next/link';
import { useSession } from 'next-auth/react';
import useFetch from '../../hooks/useFetch';
import Spinner from '../../components/Spinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';

interface Transaction {
  id: string;
  amount: number;
  currency: string;
  status: string;
  offer: { id: string; title: string };
}

const TransactionsPage = () => {
  const { data: session } = useSession();
  const { data: txs, loading, error, refetch } = useFetch<Transaction[]>(session ? '/api/transactions' : null);

  if (!session) return <p className="container mx-auto p-4">Devi essere loggato</p>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Le mie transazioni</h1>
      {loading && <Spinner />}
      {error && <ErrorMessage message={error} onRetry={refetch} />}
      {!loading && !error && txs && txs.length === 0 && (
        <EmptyState message="Nessuna transazione trovata." actionLabel="Esplora le offerte" actionHref="/offers" />
      )}
      {txs && txs.length > 0 && (
        <ul className="space-y-4">
          {txs.map((t) => (
            <li key={t.id} className="border p-4 rounded hover:shadow-md transition-shadow">
              <h2 className="font-semibold">{t.offer.title}</h2>
              <p>Importo: {t.amount} {t.currency.toUpperCase()}</p>
              <p>Stato: {t.status}</p>
              <Link href={`/transactions/${t.id}`} className="text-blue-500 hover:underline">
                Dettagli
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TransactionsPage;
