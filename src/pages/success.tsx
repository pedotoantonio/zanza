import Link from 'next/link';

const SuccessPage = () => (
  <div className="container mx-auto p-4 text-center py-12">
    <h1 className="text-2xl font-bold mb-4">Acquisto completato!</h1>
    <p className="mb-4">Grazie per aver acquistato questa consulenza.</p>
    <Link href="/transactions" className="text-blue-500 hover:underline">
      Vai alle tue transazioni
    </Link>
  </div>
);

export default SuccessPage;
