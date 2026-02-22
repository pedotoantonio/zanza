import Link from 'next/link';

interface EmptyStateProps {
  message: string;
  actionLabel?: string;
  actionHref?: string;
}

const EmptyState = ({ message, actionLabel, actionHref }: EmptyStateProps) => (
  <div className="text-center py-12 text-gray-500">
    <p className="mb-4">{message}</p>
    {actionLabel && actionHref && (
      <Link href={actionHref} className="text-blue-500 hover:underline">
        {actionLabel}
      </Link>
    )}
  </div>
);

export default EmptyState;
