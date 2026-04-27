import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-8">Pagina non trovata</p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => window.history.back()}
            className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Torna indietro
          </button>
          <Link
            to="/"
            className="flex items-center bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90"
          >
            <Home className="w-4 h-4 mr-2" />
            Vai alla home
          </Link>
        </div>
      </div>
    </div>
  );
}
