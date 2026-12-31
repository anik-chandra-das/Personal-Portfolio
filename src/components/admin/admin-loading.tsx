/** Skeleton for dashboard pages: shown instantly on navigation while data streams in. */
export function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <div className="mb-6 h-8 w-48 rounded-lg bg-surface-2" />
      <div className="card divide-y divide-border">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 rounded bg-surface-2" />
              <div className="h-3 w-2/3 rounded bg-surface-2" />
            </div>
            <div className="h-8 w-16 rounded-lg bg-surface-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
