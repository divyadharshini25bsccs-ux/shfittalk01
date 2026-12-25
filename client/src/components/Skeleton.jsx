export const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse rounded-xl bg-sand-200/70 ${className}`} aria-hidden="true" />
);

export const CardSkeleton = ({ lines = 3 }) => (
  <div className="bg-white border border-sand-200 rounded-2xl p-6 shadow-soft space-y-3">
    <Skeleton className="h-5 w-1/3" />
    {Array.from({ length: lines }).map((_, idx) => (
      <Skeleton key={idx} className={`h-4 ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`} />
    ))}
  </div>
);

export default Skeleton;
