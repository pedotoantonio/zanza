import { useState } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import useFetch from '../../hooks/useFetch';
import Spinner from '../../components/Spinner';
import ErrorMessage from '../../components/ErrorMessage';

interface Transaction {
  id: string;
  amount: number;
  currency: string;
  status: string;
  offer: { id: string; title: string };
}

const TransactionDetail = () => {
  const router = useRouter();
  const { id } = router.query;
  const { data: session } = useSession();
  const { data: tx, loading, error, refetch } = useFetch<Transaction>(id ? `/api/transactions/${id}` : null);
  const [completing, setCompleting] = useState(false);
  const [localStatus, setLocalStatus] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSent, setReviewSent] = useState(false);
  const [sendingReview, setSendingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const markComplete = async () => {
    setCompleting(true);
    try {
      await fetch(`/api/transactions/${id}/complete`, { method: 'POST' });
      setLocalStatus('COMPLETED');
    } catch {
      // ignore
    } finally {
      setCompleting(false);
    }
  };

  const sendReview = async () => {
    if (rating < 1 || rating > 5) {
      setReviewError('La valutazione deve essere tra 1 e 5');
      return;
    }
    setSendingReview(true);
    setReviewError(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offerId: tx?.offer.id, rating, comment }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `Errore ${res.status}`);
      }
      setReviewSent(true);
    } catch (err: any) {
      setReviewError(err.message || 'Errore nell\'invio della recensione');
    } finally {
      setSendingReview(false);
    }
  };

  if (!session) return <p className="container mx-auto p-4">Devi essere loggato</p>;
  if (loading) return <Spinner />;
  if (error) return <div className="container mx-auto p-4"><ErrorMessage message={error} onRetry={refetch} /></div>;
  if (!tx) return <div className="container mx-auto p-4"><ErrorMessage message="Transazione non trovata" /></div>;

  const currentStatus = localStatus || tx.status;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Dettaglio Transazione</h1>
      <p>Offerta: {tx.offer.title}</p>
      <p>Importo: {tx.amount} {tx.currency.toUpperCase()}</p>
      <p>Stato: {currentStatus}</p>
      {session.user.role === 'SKILLED' && currentStatus === 'PENDING' && (
        <button
          onClick={markComplete}
          disabled={completing}
          className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {completing ? 'Aggiornamento...' : 'Segna come completata'}
        </button>
      )}
      {session.user.role === 'SCOUT' && currentStatus === 'COMPLETED' && !reviewSent && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold">Lascia una recensione</h2>
          {reviewError && <div className="mt-2"><ErrorMessage message={reviewError} /></div>}
          <div className="mt-2">
            <label>Valutazione:</label>
            <input
              type="number"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(Math.min(5, Math.max(1, parseInt(e.target.value, 10) || 1)))}
              className="border p-1 ml-2 rounded w-16"
            />
          </div>
          <div className="mt-2">
            <label>Commento:</label>
            <textarea
              className="border p-1 ml-2 w-full rounded"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={2000}
            />
          </div>
          <button
            onClick={sendReview}
            disabled={sendingReview}
            className="mt-2 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sendingReview ? 'Invio in corso...' : 'Invia'}
          </button>
        </div>
      )}
      {reviewSent && <p className="mt-4 text-green-600">Recensione inviata!</p>}
    </div>
  );
};

export default TransactionDetail;
