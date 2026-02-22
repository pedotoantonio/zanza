import { useState } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import ErrorMessage from '../../components/ErrorMessage';

const CreateOffer = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const [form, setForm] = useState({ title: '', description: '', category: '', price: '', duration: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!session || session.user.role !== 'SKILLED') {
    return <p className="container mx-auto p-4">Accesso negato</p>;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `Errore ${res.status}`);
      }
      router.push('/offers');
    } catch (err: any) {
      setError(err.message || 'Errore durante la creazione');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-lg">
      <h1 className="text-2xl font-bold mb-4">Crea Offerta</h1>
      {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Titolo</label>
          <input name="title" value={form.title} onChange={handleChange} required minLength={3} maxLength={200} className="border p-2 w-full rounded" />
        </div>
        <div>
          <label className="block font-medium mb-1">Descrizione</label>
          <textarea name="description" value={form.description} onChange={handleChange} required minLength={10} maxLength={5000} className="border p-2 w-full rounded" rows={4} />
        </div>
        <div>
          <label className="block font-medium mb-1">Categoria</label>
          <input name="category" value={form.category} onChange={handleChange} required minLength={2} maxLength={100} className="border p-2 w-full rounded" />
        </div>
        <div>
          <label className="block font-medium mb-1">Prezzo (USD)</label>
          <input name="price" type="number" step="0.01" min="0.01" max="100000" value={form.price} onChange={handleChange} required className="border p-2 w-full rounded" />
        </div>
        <div>
          <label className="block font-medium mb-1">Durata (minuti)</label>
          <input name="duration" type="number" min="1" max="1440" value={form.duration} onChange={handleChange} required className="border p-2 w-full rounded" />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Creazione in corso...' : 'Crea'}
        </button>
      </form>
    </div>
  );
};

export default CreateOffer;
