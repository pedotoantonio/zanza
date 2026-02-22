import { useState } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { loadStripe } from '@stripe/stripe-js';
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
  skilled: { id: string; name?: string; image?: string };
}

interface Review {
  id: string;
  rating: number;
  comment?: string;
  reviewer: { id: string; name?: string };
}

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const OfferDetail = () => {
  const router = useRouter();
  const { id } = router.query;
  const { data: session } = useSession();
  const { data: offer, loading: loadingOffer, error: errorOffer, refetch: refetchOffer } = useFetch<Offer>(id ? `/api/offers/${id}` : null);
  const { data: reviews, loading: loadingReviews, error: errorReviews, refetch: refetchReviews } = useFetch<Review[]>(id ? `/api/reviews?offerId=${id}` : null);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  const handlePurchase = async () => {
    setPurchasing(true);
    setPurchaseError(null);
    try {
      const res = await fetch('/api/stripe/checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offerId: id })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `Errore ${res.status}`);
      }
      const { id: sessionId } = await res.json();
      const stripe = await stripePromise;
      if (stripe) {
        const { error } = await stripe.redirectToCheckout({ sessionId });
        if (error) throw new Error(error.message);
      }
    } catch (err: any) {
      setPurchaseError(err.message || 'Errore durante l\'acquisto');
    } finally {
      setPurchasing(false);
    }
  };

  if (loadingOffer) return <Spinner />;
  if (errorOffer) return <div className="container mx-auto p-4"><ErrorMessage message={errorOffer} onRetry={refetchOffer} /></div>;
  if (!offer) return <div className="container mx-auto p-4"><EmptyState message="Offerta non trovata." /></div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-2">{offer.title}</h1>
      <p className="mb-2">{offer.description}</p>
      <p className="mb-2">Categoria: {offer.category}</p>
      <p className="mb-4 font-semibold">Prezzo: ${offer.price}</p>
      {purchaseError && <div className="mb-4"><ErrorMessage message={purchaseError} /></div>}
      {session && session.user.role === 'SCOUT' && (
        <button
          onClick={handlePurchase}
          disabled={purchasing}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {purchasing ? 'Elaborazione...' : 'Acquista'}
        </button>
      )}
      <h2 className="text-xl font-bold mt-6">Recensioni</h2>
      {loadingReviews && <Spinner />}
      {errorReviews && <ErrorMessage message={errorReviews} onRetry={refetchReviews} />}
      {!loadingReviews && !errorReviews && reviews && reviews.length === 0 && (
        <p className="text-gray-500 mt-2">Nessuna recensione ancora.</p>
      )}
      {reviews && reviews.length > 0 && (
        <ul className="mt-2 space-y-4">
          {reviews.map((r) => (
            <li key={r.id} className="border p-2 rounded">
              <p className="font-semibold">{r.reviewer.name}: {r.rating}/5</p>
              {r.comment && <p>{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default OfferDetail;
