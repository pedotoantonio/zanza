import dynamic from 'next/dynamic';

const DealsContent = dynamic(
  () => import('@/components/dashboard/DealsContent').then(mod => ({ default: mod.DealsContent })),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-32 animate-pulse" />
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    )
  }
);

export default function DealsPage() {
  return <DealsContent />;
}
