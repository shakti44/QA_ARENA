/** Layout-shaped placeholder shown while a URL-specific page streams in. */
export function PageSkeleton({ withSidebar = false }: { withSidebar?: boolean }) {
  const bar = "animate-pulse rounded-md bg-bg-2";
  return (
    <div className={withSidebar ? "mx-auto grid max-w-6xl gap-10 lg:grid-cols-[250px_1fr]" : "mx-auto max-w-4xl"} aria-busy="true" aria-label="Loading">
      {withSidebar && (
        <div className="hidden space-y-2 lg:block">
          {Array.from({ length: 10 }, (_, i) => <div key={i} className={`${bar} h-7`} />)}
        </div>
      )}
      <div className="space-y-4">
        <div className={`${bar} h-4 w-32`} />
        <div className={`${bar} h-9 w-3/4`} />
        <div className={`${bar} h-4 w-1/2`} />
        <div className={`${bar} mt-8 h-40 w-full`} />
        <div className={`${bar} h-4 w-full`} />
        <div className={`${bar} h-4 w-5/6`} />
      </div>
    </div>
  );
}
