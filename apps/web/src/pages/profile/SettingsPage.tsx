import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { Loader2, Check } from 'lucide-react';

interface SettingsForm {
  phone?: string;
  locale: string;
}

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const { register, handleSubmit } = useForm<SettingsForm>({
    defaultValues: {
      phone: user?.phone || '',
      locale: user?.locale || 'it',
    },
  });

  const mutation = useMutation({
    mutationFn: (data: SettingsForm) => usersApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  const onSubmit = (data: SettingsForm) => {
    mutation.mutate(data);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Impostazioni</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Telefono</label>
          <input
            type="tel"
            {...register('phone')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            placeholder="+39..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Lingua</label>
          <select
            {...register('locale')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          >
            <option value="it">Italiano</option>
            <option value="en">English</option>
          </select>
        </div>

        {mutation.isSuccess && (
          <div className="flex items-center text-green-600">
            <Check className="w-4 h-4 mr-2" />
            Impostazioni salvate
          </div>
        )}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full bg-primary text-white py-2.5 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Salvataggio...
            </>
          ) : (
            'Salva impostazioni'
          )}
        </button>
      </form>
    </div>
  );
}
