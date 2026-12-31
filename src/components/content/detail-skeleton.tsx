/** Skeleton shaped like a detail page header + body, to avoid layout shift. */
export function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <div className="h-10 w-3/4 rounded-lg bg-surface-2 sm:h-14" />
      <div className="mt-4 h-5 w-full rounded bg-surface-2" />
      <div className="mt-2 h-5 w-2/3 rounded bg-surface-2" />
      <div className="mt-6 flex gap-3"><div className="h-9 w-28 rounded-lg bg-surface-2" /><div className="h-9 w-28 rounded-lg bg-surface-2" /></div>
      <div className="mt-10 h-64 rounded-2xl bg-surface-2" />
    </div>
  );
}
