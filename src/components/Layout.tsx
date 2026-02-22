import Link from 'next/link';
import { useSession, signIn, signOut } from 'next-auth/react';
import { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            Zanza
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/offers" className="text-gray-700 hover:text-blue-500">
              Offerte
            </Link>
            {session ? (
              <>
                <Link href="/transactions" className="text-gray-700 hover:text-blue-500">
                  Transazioni
                </Link>
                {session.user.role === 'SKILLED' && (
                  <Link href="/offers/create" className="text-gray-700 hover:text-blue-500">
                    Crea Offerta
                  </Link>
                )}
                <span className="text-sm text-gray-500">
                  {session.user.name || session.user.email} ({session.user.role})
                </span>
                <button
                  onClick={() => signOut()}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  Esci
                </button>
              </>
            ) : (
              <button
                onClick={() => signIn()}
                className="text-blue-500 hover:text-blue-700"
              >
                Accedi
              </button>
            )}
          </div>
        </div>
      </nav>
      <main className="flex-1">{children}</main>
      <footer className="bg-gray-100 border-t py-4 text-center text-sm text-gray-500">
        Zanza - Marketplace dell&apos;informazione
      </footer>
    </div>
  );
};

export default Layout;
