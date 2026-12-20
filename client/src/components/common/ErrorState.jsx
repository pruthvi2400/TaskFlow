export const ErrorState = ({
  title = 'Something went wrong',
  message = '',
  onRetry,
  retryLabel = 'Try again',
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-4xl mb-4">⚠️</div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      {message && <p className="text-gray-500 mb-6 max-w-xs">{message}</p>}
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
};
