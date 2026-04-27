import dynamic from 'next/dynamic';

const DisputesContent = dynamic(
  () => import('@/components/dashboard/DisputesContent').then(mod => ({ default: mod.DisputesContent })),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-32 animate-pulse" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
              <div className="h-4 bg-gray-200 rounded w-2/3" />
            </div>
          ))}
        </div>
      </div>
    )
  }
);

export default function DisputesPage() {
  return <DisputesContent />;
}
