import Link from 'next/link';

const CancelPage = () => (
  <div className="container mx-auto p-4 text-center py-12">
    <h1 className="text-2xl font-bold mb-4">Acquisto annullato</h1>
    <p className="mb-4">Hai annullato l&apos;operazione. Torna alle offerte per riprovare.</p>
    <Link href="/offers" className="text-blue-500 hover:underline">
      Visualizza offerte
    </Link>
  </div>
);

export default CancelPage;
