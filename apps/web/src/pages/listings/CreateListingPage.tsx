import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { listingsApi } from '@/lib/api';
import { ArrowLeft, Loader2 } from 'lucide-react';

interface CreateListingForm {
  verticalCode: string;
  title: string;
  description?: string;
  priceMode: string;
  priceValue: number;
}

export default function CreateListingPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<CreateListingForm>();

  const mutation = useMutation({
    mutationFn: (data: CreateListingForm) => listingsApi.create({
      ...data,
      publicMetadata: {},
    }),
    onSuccess: (response) => {
      navigate(`/listings/${response.data.data.id}`);
    },
  });

  const onSubmit = (data: CreateListingForm) => {
    mutation.mutate(data);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Torna indietro
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Crea un nuovo listing</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
          <select
            {...register('verticalCode', { required: 'Seleziona una categoria' })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          >
            <option value="">Seleziona...</option>
            <option value="REAL_ESTATE">Immobiliare</option>
            <option value="VEHICLES">Veicoli</option>
            <option value="RECRUITING">Recruiting</option>
            <option value="CONTACTS">Contatti</option>
            <option value="COLLECTIBLES">Collezionismo</option>
          </select>
          {errors.verticalCode && <p className="mt-1 text-sm text-red-600">{errors.verticalCode.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Titolo</label>
          <input
            type="text"
            {...register('title', { required: 'Titolo richiesto', minLength: { value: 5, message: 'Minimo 5 caratteri' } })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            placeholder="Es: Opportunità immobiliare zona centro"
          />
          {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descrizione (opzionale)</label>
          <textarea
            {...register('description')}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            placeholder="Descrivi l'informazione che stai vendendo..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Modalità prezzo</label>
            <select
              {...register('priceMode', { required: 'Seleziona modalità' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="FIXED">Fisso</option>
              <option value="NEGOTIABLE">Trattabile</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prezzo (€)</label>
            <input
              type="number"
              {...register('priceValue', { required: 'Prezzo richiesto', min: { value: 0, message: 'Prezzo non valido' } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="0"
            />
            {errors.priceValue && <p className="mt-1 text-sm text-red-600">{errors.priceValue.message}</p>}
          </div>
        </div>

        {mutation.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-600">
              {(mutation.error as any)?.response?.data?.error?.message || 'Errore durante la creazione'}
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creazione in corso...
            </>
          ) : (
            'Crea listing'
          )}
        </button>
      </form>
    </div>
  );
}
