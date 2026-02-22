interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

const ErrorMessage = ({ message, onRetry }: ErrorMessageProps) => (
  <div className="bg-red-50 border border-red-200 rounded p-4 text-center">
    <p className="text-red-700 mb-2">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600"
      >
        Riprova
      </button>
    )}
  </div>
);

export default ErrorMessage;
