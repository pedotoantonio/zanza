import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth';
import {
  Search,
  PlusCircle,
  Briefcase,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  BookOpen,
  HelpCircle,
} from 'lucide-react';
import { useState } from 'react';

export default function MainLayout() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">Z</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Zanzà</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-6">
              <Link
                to="/listings"
                className="flex items-center space-x-1 text-gray-600 hover:text-primary transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>Esplora</span>
              </Link>

              {isAuthenticated ? (
                <>
                  <Link
                    to="/listings/new"
                    className="flex items-center space-x-1 text-gray-600 hover:text-primary transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Pubblica</span>
                  </Link>
                  <Link
                    to="/deals"
                    className="flex items-center space-x-1 text-gray-600 hover:text-primary transition-colors"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>I miei Deal</span>
                  </Link>

                  {/* User Menu */}
                  <div className="relative group">
                    <button className="flex items-center space-x-2 text-gray-600 hover:text-primary transition-colors">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4" />
                      </div>
                      <span className="hidden lg:inline">{user?.email}</span>
                    </button>

                    {/* Dropdown */}
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                      <Link
                        to="/profile"
                        className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-50"
                      >
                        <User className="w-4 h-4" />
                        <span>Profilo</span>
                      </Link>
                      <Link
                        to="/my-listings"
                        className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-50"
                      >
                        <Briefcase className="w-4 h-4" />
                        <span>I miei Listing</span>
                      </Link>
                      <Link
                        to="/settings"
                        className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-50"
                      >
                        <Settings className="w-4 h-4" />
                        <span>Impostazioni</span>
                      </Link>
                      <hr className="my-1" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-gray-50 w-full text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Esci</span>
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/login"
                    className="text-gray-600 hover:text-primary transition-colors"
                  >
                    Accedi
                  </Link>
                  <Link
                    to="/register"
                    className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Registrati
                  </Link>
                </div>
              )}
            </nav>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-3 space-y-3">
              <Link
                to="/listings"
                className="flex items-center space-x-2 text-gray-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Search className="w-5 h-5" />
                <span>Esplora</span>
              </Link>

              {isAuthenticated ? (
                <>
                  <Link
                    to="/listings/new"
                    className="flex items-center space-x-2 text-gray-600"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <PlusCircle className="w-5 h-5" />
                    <span>Pubblica</span>
                  </Link>
                  <Link
                    to="/deals"
                    className="flex items-center space-x-2 text-gray-600"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Briefcase className="w-5 h-5" />
                    <span>I miei Deal</span>
                  </Link>
                  <Link
                    to="/profile"
                    className="flex items-center space-x-2 text-gray-600"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <User className="w-5 h-5" />
                    <span>Profilo</span>
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center space-x-2 text-red-600 w-full"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Esci</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block text-gray-600"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Accedi
                  </Link>
                  <Link
                    to="/register"
                    className="block bg-primary text-white px-4 py-2 rounded-lg text-center"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Registrati
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Zanzà</h3>
              <p className="text-sm text-gray-600">
                Marketplace dell'informazione di valore
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Link utili</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link to="/listings" className="hover:text-primary">Esplora</Link></li>
                <li><Link to="/listings/new" className="hover:text-primary">Pubblica</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Supporto</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link to="/guida" className="hover:text-primary flex items-center gap-1"><BookOpen className="w-3 h-3" />Guida Utente</Link></li>
                <li><Link to="/guida#faq" className="hover:text-primary flex items-center gap-1"><HelpCircle className="w-3 h-3" />FAQ</Link></li>
                <li><a href="mailto:support@zanza.it" className="hover:text-primary">Contattaci</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Legale</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-primary">Privacy</a></li>
                <li><a href="#" className="hover:text-primary">Termini</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
            &copy; {new Date().getFullYear()} Zanzà. Tutti i diritti riservati.
          </div>
        </div>
      </footer>
    </div>
  );
}
