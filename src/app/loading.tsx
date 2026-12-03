export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page content"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="animate-pulse space-y-8">
        <div className="h-44 w-full rounded-2xl bg-slate-200 sm:h-60" />

        <div className="space-y-3">
          <div className="h-6 w-44 rounded-lg bg-slate-200" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-32 rounded-xl bg-slate-200"
              />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="h-6 w-52 rounded-lg bg-slate-200" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-64 rounded-xl bg-slate-200"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
