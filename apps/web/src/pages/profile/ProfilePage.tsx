import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { User, Mail, Phone, Shield, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);

  const { data } = useQuery({
    queryKey: ['profile'],
    queryFn: () => usersApi.getProfile(),
  });

  const profile = data?.data?.data || user;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Il mio profilo</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div className="ml-4">
              <h2 className="text-lg font-semibold text-gray-900">{profile?.email}</h2>
              <div className="flex items-center text-sm text-gray-500">
                <Shield className="w-4 h-4 mr-1" />
                KYC: {profile?.kycLevel || 'NONE'}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center">
            <Mail className="w-5 h-5 text-gray-400 mr-3" />
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="text-gray-900">{profile?.email}</p>
            </div>
          </div>

          <div className="flex items-center">
            <Phone className="w-5 h-5 text-gray-400 mr-3" />
            <div>
              <p className="text-sm text-gray-500">Telefono</p>
              <p className="text-gray-900">{profile?.phone || 'Non specificato'}</p>
            </div>
          </div>

          <div className="flex items-center">
            <Calendar className="w-5 h-5 text-gray-400 mr-3" />
            <div>
              <p className="text-sm text-gray-500">Iscritto dal</p>
              <p className="text-gray-900">
                {profile?.createdAt
                  ? format(new Date(profile.createdAt), 'dd MMMM yyyy', { locale: it })
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
