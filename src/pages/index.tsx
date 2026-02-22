import type { NextPage } from 'next';
import Link from 'next/link';

const Home: NextPage = () => (
  <div className="container mx-auto p-4 text-center py-16">
    <h1 className="text-4xl font-bold mb-4">Benvenuto su Zanza</h1>
    <p className="mb-8 text-lg text-gray-600">Marketplace dell&apos;informazione</p>
    <Link href="/offers" className="bg-blue-500 text-white px-6 py-3 rounded hover:bg-blue-600">
      Esplora le offerte
    </Link>
  </div>
);

export default Home;
