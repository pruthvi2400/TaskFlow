export const SkeletonLoader = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse rounded-md bg-emerald-100 ${className}`}
    />
  );
};

export const SkeletonCard = () => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
      <div className="h-4 w-3/4 mb-4">
        <SkeletonLoader className="h-4 w-3/4" />
      </div>
      <div className="h-3 w-full mb-3">
        <SkeletonLoader className="h-3 w-full" />
      </div>
      <div className="h-3 w-2/3">
        <SkeletonLoader className="h-3 w-2/3" />
      </div>
    </div>
  );
};
